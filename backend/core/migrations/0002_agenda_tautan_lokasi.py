from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("core", "0001_initial"),
    ]

    operations = [
        migrations.AddField(
            model_name="agenda",
            name="tautan_lokasi",
            field=models.URLField(blank=True, default=""),
        ),
    ]
