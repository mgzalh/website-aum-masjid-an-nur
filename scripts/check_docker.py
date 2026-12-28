"""Smoke test khusus runner CI yang terisolasi, bukan database pengguna."""
import os
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import urljoin
from urllib.request import urlopen

if not os.environ.get("GITHUB_ACTIONS"):
    raise SystemExit("Pemeriksaan ini hanya untuk runner GitHub Actions yang terisolasi.")


def shell(code):
    subprocess.run(["docker", "compose", "exec", "-T", "api", "python", "manage.py", "shell", "-c", code], check=True)


def fetch(url):
    with urlopen(url, timeout=15) as response:
        assert response.status == 200, url
        return response.read()


web = "http://localhost:3000"
api = "http://localhost:8000"
assert b'id="root"' in fetch(web + "/donasi")  # nginx SPA fallback
assert b"metode" not in fetch(api + "/api/donasi/")  # belum ada program diterbitkan
login = fetch(api + "/admin/login/").decode()
css = re.search(r'href="([^"]*admin_green[^\"]*\.css)"', login)
assert css, "CSS tema admin tidak ditemukan"
assert b"annur-brand" in fetch(urljoin(api, css.group(1)))
shell("from django.conf import settings; from django.db import connection; import os; assert not settings.DEBUG; assert connection.vendor == 'postgresql'; assert os.getuid() != 0")

if sys.argv[1] == "prepare":
    subprocess.run(["docker", "compose", "cp", str(Path("frontend/public/images/mihrab-masjid-an-nur.jpg")), "api:/tmp/docker-smoke.jpg"], check=True)
    shell("from core.models import Donasi; from django.core.files.base import ContentFile; from pathlib import Path; assert not Donasi.objects.filter(judul='__docker_smoke__').exists(); p=Donasi.objects.create(judul='__docker_smoke__', ringkasan='Hanya untuk pengujian CI', aktif=False); p.gambar.save('docker-smoke.jpg', ContentFile(Path('/tmp/docker-smoke.jpg').read_bytes()))")
elif sys.argv[1] == "verify":
    shell("from core.models import Donasi; from urllib.request import urlopen; p=Donasi.objects.get(judul='__docker_smoke__'); assert p.gambar.storage.exists(p.gambar.name); r=urlopen('http://127.0.0.1:8000'+p.gambar.url); assert r.status == 200; assert len(r.read()) > 100; p.gambar.delete(save=False); p.delete()")
else:
    raise SystemExit("Gunakan prepare atau verify")
print("Docker smoke test:", sys.argv[1], "OK")
