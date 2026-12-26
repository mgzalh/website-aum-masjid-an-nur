from django.utils.text import slugify


def buat_slug_unik(model, sumber, instance_pk=None, field="slug", maks=200):
    """Membuat slug dari teks sumber yang dijamin unik dalam model."""
    dasar = (slugify(sumber) or "item")[:maks]
    kandidat = dasar
    nomor = 2
    qs = model.objects.exclude(pk=instance_pk) if instance_pk else model.objects.all()
    while qs.filter(**{field: kandidat}).exists():
        akhiran = f"-{nomor}"
        kandidat = f"{dasar[: maks - len(akhiran)]}{akhiran}"
        nomor += 1
    return kandidat
