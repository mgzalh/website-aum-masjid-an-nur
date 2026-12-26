from rest_framework.exceptions import Throttled
from rest_framework.throttling import AnonRateThrottle


class PesanIPThrottle(AnonRateThrottle):
    """Maksimal 5 pesan per jam per IP (diatur di DEFAULT_THROTTLE_RATES['pesan'])."""

    scope = "pesan"

    def throttled(self, request, wait):
        raise Throttled(
            wait=wait,
            detail="Terlalu banyak pesan dari alamat ini. Silakan coba lagi nanti.",
        )
