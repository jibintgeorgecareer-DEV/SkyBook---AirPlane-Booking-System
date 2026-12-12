from rest_framework import serializers
from authentication.models import CustomUser
from booking.models import BookedFlight

# To list all users in the system
class ListAllUsersSerializer(serializers.ModelSerializer): 

    class Meta:

        model = CustomUser
        fields = ["id", "username", "email", "role", "phone","approval_status"]


class PendingUsersSerializer(serializers.ModelSerializer):

    class Meta:
        model = CustomUser
        fields = ["id", "username", "email", "role", "phone","approval_status"]

class StatusUserSerializer(serializers.Serializer):

    approval_status = serializers.ChoiceField(choices=["APPROVED", "REJECTED", "PENDING"])

    def update(self, user, validated_data):

        user.approval_status = validated_data["approval_status"]
        user.save()
        return user

class AdminBookedFlightSerializer(serializers.ModelSerializer):
    class Meta:
        model = BookedFlight
        fields = "__all__"





