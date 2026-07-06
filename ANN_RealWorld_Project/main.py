from src.components.data_ingestion import DataIngestion
from src.components.data_validation import DataValidation

import logging
import src.logger


def main():

    try:

        logging.info("Application Started")

        ingestion = DataIngestion(
            "data/raw/employee_attrition.csv"
        )

        df = ingestion.load_data()

        validator = DataValidation(df)

        validator.validate_dataset()

        print(df.head())

        logging.info("Application Finished Successfully")

    except Exception as e:
        logging.exception(e)
        raise e


if __name__ == "__main__":
    main()