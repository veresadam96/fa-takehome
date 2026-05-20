import os
import csv
from itertools import islice

from app import db, flask_app
from app.models import FuelType, Brand, Car, CarImportError, Source, Model
from app.csv_utils import clean_rows, get_file_row_errors, parse_registration_date

from sqlalchemy.dialects.postgresql import insert

def upsert_names(model_class, names):
    if not names:
        return {}
    stmt = insert(model_class).values([{"name": n} for n in names])
    stmt = stmt.on_conflict_do_update(
        index_elements=["name"],
        set_={"name": stmt.excluded.name},
    ).returning(model_class.id, model_class.name)
    result = db.session.execute(stmt)
    return {row.name: row.id for row in result}

def upsert_models(pairs):
    if not pairs:
        return {}
    stmt = insert(Model).values(
        [{"brand_id": bid, "name": n} for bid, n in pairs]
    )
    stmt = stmt.on_conflict_do_update(
        index_elements=["brand_id", "name"],
        set_={"name": stmt.excluded.name},
    ).returning(Model.id, Model.brand_id, Model.name)
    result = db.session.execute(stmt)
    return {(row.brand_id, row.name): row.id for row in result}

def process_upload(file_path: str):
    try:
        with flask_app.app_context():
            #stream the file instead of reading the whole thing into ram
            with open(file_path, "r", encoding="utf-8-sig", newline="") as stream:
                dict_reader = csv.DictReader(stream)
                required_columns = {"id", "brand", "model", "price", "registration_date", "mileage_km", "fuel_type", "source"}
                if not dict_reader.fieldnames or not required_columns.issubset(dict_reader.fieldnames):
                    db.session.add(CarImportError(error="Invalid columns in CSV"))
                    db.session.commit()
                    return { "error": "Invalid columns in CSV" }
                reader = clean_rows(dict_reader)

                #caching fuel types (5 rows preseeded as written in test .csv)
                fuel_type_ids = {
                    ft.name: ft.id
                    for ft in db.session.query(FuelType).all()
                }

                #csv read and insert batch size
                batch_size = 1000
                inserted = 0
                invalid = []
                while True:
                    batch = list(islice(reader, batch_size))
                    if not batch:
                        break

                    valid = []
                    error_rows = []
                    for row in batch:
                        errors = get_file_row_errors(row)
                        if errors:
                            for error in errors:
                                msg = f"id={row.get('id', '?')}: {error}"[:500]
                                error_rows.append({"error": msg})
                            invalid.append({"id": row["id"], "error": errors})
                        else:
                            valid.append(row)

                    #jump to next batch if no valid rows exist
                    if not valid:
                        continue

                    #do an upsert for each data table referenced in foreign keys
                    #the postgres upsert returns the conflicting id, without changing the row
                    brand_ids = upsert_names(Brand, {r["brand"] for r in valid})
                    source_ids = upsert_names(Source, {r["source"] for r in valid})

                    #model has a foreign key on brands and a composite unique constraint requires
                    #both the brand and model keys to find the model_id
                    model_keys = {(brand_ids[r["brand"]], r["model"]) for r in valid}
                    model_ids = upsert_models(model_keys)

                    if error_rows:
                        db.session.execute(insert(CarImportError).values(error_rows))

                    car_rows = [
                        {
                            "model_id": model_ids[(brand_ids[r["brand"]], r["model"])],
                            "price": int(r["price"]),
                            "registration_date": parse_registration_date(r["registration_date"]),
                            "mileage_km": int(r["mileage_km"]),
                            "fuel_type_id": fuel_type_ids[r["fuel_type"]],
                            "source_id": source_ids[r["source"]],
                        }
                        for r in valid
                    ]
                    car_stmt = insert(Car).values(car_rows).on_conflict_do_nothing()
                    result = db.session.execute(car_stmt)
                    db.session.commit()
                    inserted += result.rowcount
                return {
                    "inserted": inserted,
                    "errors": invalid,
                }
    finally:
        if os.path.exists(file_path):
            os.remove(file_path)