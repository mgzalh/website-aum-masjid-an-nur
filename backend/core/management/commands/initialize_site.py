"""Isi data awal hanya saat database baru, agar restart tidak menimpa suntingan admin."""
from django.core.management import call_command
from django.core.management.base import BaseCommand
from core.models import Profil


class Command(BaseCommand):
    help = "Mengisi data awal bila database belum memiliki profil masjid."

    def handle(self, *args, **options):
        if not Profil.objects.exists():
            call_command("seed_data", stdout=self.stdout)
        else:
            self.stdout.write("Profil sudah ada; data pengurus dipertahankan.")
