import os
import sys

import pandas as pd
import logging

from src.exception import CustomException


class DataIngestion:
    """
    Responsible for loading the raw dataset.
    """

    def __init__(self, data_path):
        self.data_path = data_path

    def load_data(self):
        try:
            logging.info("Entered the data ingestion component.")

            if not os.path.exists(self.data_path):
                raise FileNotFoundError(
                    f"Dataset not found at {self.data_path}"
                )

            logging.info("Reading the dataset.")

            df = pd.read_csv(self.data_path)

            logging.info(
                f"Dataset loaded successfully with shape {df.shape}"
            )

            return df

        except Exception as e:
            logging.error("Exception occurred during data ingestion.")
            raise CustomException(e, sys)