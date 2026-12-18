import uuid
from typing import Optional

from app.core.config import get_settings

settings = get_settings()


class StorageService:
    """S3-compatible object storage wrapper with short-lived signed URL generation."""

    def build_storage_key(self, user_id: str, filename: str) -> str:
        safe_name = filename.replace("/", "_").replace("\\", "_")
        return f"users/{user_id}/documents/{uuid.uuid4()}-{safe_name}"

    def generate_signed_url(self, storage_key: str, expires_in: int = 300) -> Optional[str]:
        if not (settings.S3_ACCESS_KEY and settings.S3_SECRET_KEY):
            return None
        import boto3

        client = boto3.client(
            "s3",
            endpoint_url=settings.S3_ENDPOINT_URL or None,
            aws_access_key_id=settings.S3_ACCESS_KEY,
            aws_secret_access_key=settings.S3_SECRET_KEY,
            region_name=settings.S3_REGION,
        )
        return client.generate_presigned_url(
            "get_object",
            Params={"Bucket": settings.S3_BUCKET_NAME, "Key": storage_key},
            ExpiresIn=expires_in,
        )
