import logging
import sys

from src.exception import CustomException


class DataValidation:

    def __init__(self, df):
        self.df = df

    def validate_dataset(self):

        try:
            logging.info("Starting Data Validation")

            # 1. Dataset should not be empty
            assert self.df.shape[0] > 0, "Dataset is empty"

            # 2. Target column should exist
            assert "Attrition" in self.df.columns, "Target column Attrition not found"

            # 3. Check missing values
            missing_values = self.df.isnull().sum().sum()

            logging.info(f"Total Missing Values : {missing_values}")

            # 4. Check duplicate rows
            duplicate_rows = self.df.duplicated().sum()

            logging.info(f"Duplicate Rows : {duplicate_rows}")

            logging.info("Data Validation Completed Successfully")

            return True

        except Exception as e:
            logging.error("Error occurred during Data Validation")
            raise CustomException(e, sys)