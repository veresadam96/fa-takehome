from datetime import datetime

from app.models import FuelType


#%d/%m/%Y is left out because ambiguous dates (e.g. 06/05/2025)
#can't be exactly converted to either format without risking data corruption
#thus 13/06/2025 is rejected as an unknown format
DATE_FORMATS = [
    "%Y-%m-%d",   # 2020-03-01
    "%Y/%m/%d",   # 2020/03/01
    "%m/%d/%Y",   # 03/15/2020
    "%d-%m-%Y",   # 12-08-2018
]

class DateFormatError(ValueError):
    pass

def parse_registration_date(s):
    if not s:
        raise DateFormatError("Registration date cannot be empty")
    for fmt in DATE_FORMATS:
        try:
            return datetime.strptime(s, fmt).date()
        except ValueError:
            continue
    raise DateFormatError(
        "Invalid registration date '{}', must be one of: {}".format(s, ", ".join(DATE_FORMATS))
    )

def get_file_brand_errors(row):
    if not row["brand"]:
        return "Brand cannot be empty"
    return None

def get_file_model_errors(row):
    if not row["model"]:
        return "Model cannot be empty"
    return None

def get_file_price_errors(row):
    if not row["price"]:
        return "Price cannot be empty"
    try:
        val = int(row["price"])
        if val <= 0:
            raise ValueError
    except ValueError:
        return "Invalid price, must be positive integer"
    return None

def get_file_registration_errors(row):
    try:
        parse_registration_date(row["registration_date"])
    except DateFormatError as e:
        return str(e)
    return None

def get_file_mileage_errors(row):
    if not row["mileage_km"]:
        return "Mileage cannot be empty"
    try:
        val = int(row["mileage_km"])
        if val <= 0:
            raise ValueError
    except ValueError:
        return "Invalid mileage, must be positive integer"
    return None

def get_file_fuel_type_errors(row):
    if not row["fuel_type"]:
        return "Fuel type cannot be empty"
    if row["fuel_type"] not in FuelType.FUEL_TYPES:
        return "Invalid fuel type, must be one of {}".format(FuelType.FUEL_TYPES)
    return None

def get_file_source_errors(row):
    if not row["source"]:
        return "Source cannot be empty"
    return None

def get_file_row_errors(row):
    return [v for v in [
        get_file_brand_errors(row),
        get_file_model_errors(row),
        get_file_price_errors(row),
        get_file_registration_errors(row),
        get_file_mileage_errors(row),
        get_file_fuel_type_errors(row),
        get_file_source_errors(row)
    ] if v is not None]

def clean_rows(reader):
    for row in reader:
        yield {k: (v.strip() or None) for k, v in row.items()}