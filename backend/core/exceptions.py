from rest_framework.views import exception_handler as drf_handler

TERJEMAHAN = {
    "Authentication credentials were not provided.": "Anda harus masuk untuk mengakses fitur ini.",
    "You do not have permission to perform this action.": "Anda tidak memiliki izin untuk tindakan ini.",
    "Method \"DELETE\" not allowed.": "Metode ini tidak diizinkan.",
    "Not found.": "Data tidak ditemukan.",
}


def exception_handler(exc, context):
    """Menerjemahkan pesan error bawaan DRF ke bahasa Indonesia."""
    response = drf_handler(exc, context)
    if response is not None and isinstance(response.data, dict):
        detail = response.data.get("detail")
        if isinstance(detail, str) and detail in TERJEMAHAN:
            response.data["detail"] = TERJEMAHAN[detail]
    return response
