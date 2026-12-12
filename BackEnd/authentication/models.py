from django.db import models
from django.contrib.auth.models import AbstractUser

# Create your models here.

class CustomUser(AbstractUser):
    ROLES = (
        ('USER','user'),
        ('ADMIN','admin')
    )
    STATUS = (
        ('PENDING','pending'),
        ('APPROVED','approved'),
        ('REJECTED','rejected')
    )

    role = models.CharField(max_length=20, choices=ROLES, default='USER')
    approval_status = models.CharField(max_length=20, choices=STATUS, default='PENDING')
    phone = models.CharField(max_length=11, null=True, blank=True)