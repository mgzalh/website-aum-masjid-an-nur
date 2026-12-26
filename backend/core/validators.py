from django.conf import settings
from django.core.exceptions import ValidationError
from django.utils.deconstruct import deconstructible

ALLOWED_IMAGE_EXTENSIONS = ("jpg", "jpeg", "png", "webp")


def validate_ukuran_gambar(file):
    """Batasi ukuran unggahan gambar (default 2 MB)."""
    batas = settings.MAX_UPLOAD_BYTES
    if file.size > batas:
        raise ValidationError(f"Ukuran gambar maksimal {batas // (1024 * 1024)} MB.")


def validate_format_gambar(file):
    nama = (file.name or "").lower()
    if not any(nama.endswith("." + ext) for ext in ALLOWED_IMAGE_EXTENSIONS):
        raise ValidationError("Format gambar harus JPG, PNG, atau WEBP.")


ALLOWED_DOKUMEN_EXTENSIONS = ("pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx")
MAX_DOKUMEN_BYTES = 10 * 1024 * 1024


def validate_berkas_dokumen(file):
    """Dokumen unduhan: PDF/Office, maksimal 10 MB."""
    nama = (file.name or "").lower()
    if not any(nama.endswith("." + ext) for ext in ALLOWED_DOKUMEN_EXTENSIONS):
        raise ValidationError("Format berkas harus PDF, DOC/DOCX, XLS/XLSX, atau PPT/PPTX.")
    if file.size > MAX_DOKUMEN_BYTES:
        raise ValidationError("Ukuran berkas maksimal 10 MB.")
