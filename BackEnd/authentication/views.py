from django.shortcuts import render # Render HTML
from django.contrib.auth.hashers import check_password
from rest_framework.views import APIView                # Top class of view
from rest_framework.permissions import AllowAny         # allow any users to endpoint
from rest_framework.permissions import IsAuthenticated  # allow only authenticated users
from rest_framework.response import Response            # HTTP response (REST FULL)
from rest_framework_simplejwt.exceptions import TokenError  # Access Token ERROR
from rest_framework_simplejwt.tokens import RefreshToken    # To generate ACCESS token when expired
from rest_framework import status
# Create your views here.

from .serializers import RegisterSerializer, LoginSerializer
from .models import CustomUser

# User Registration Ivide!
class RegisterView(APIView):  

    def post(self, request):

        serializer = RegisterSerializer(data=request.data)

        if serializer.is_valid():    # Checks the input data is correct & safe (serializer)
            serializer.save()        # Calls create()

            return Response(
                {
                    "Message":"User Registered successfully. Account pending admin approval"
                },
                status=status.HTTP_201_CREATED
            )

        return Response(             # If input invalid 
            serializer.errors, status=status.HTTP_400_BAD_REQUEST
        )

class LoginView(APIView):

    permission_classes = [AllowAny]
    
    def post(self, request):

        serializer = LoginSerializer(data=request.data) # incoming data

        if serializer.is_valid():

            username = serializer.validated_data['username']
            password = serializer.validated_data['password']

            try:
                user = CustomUser.objects.get(username=username) # get() returns DoesNotExit error
                                                                 # if user = Null
            except CustomUser.DoesNotExist:
                return Response({
                    "Message":"User Not Exists, Please Register"
                }, status=status.HTTP_401_UNAUTHORIZED)

            if not check_password(password, user.password): # Password is wrong | return 

                return Response({
                    "Message":"Invalid Username or Password!"
                }, status=status.HTTP_401_UNAUTHORIZED)

            # Below we check users approval_status
            if user.approval_status == "PENDING":
                return Response(
                    {
                        "Message": "Your account is waiting for admin approval."
                    },
                    status=status.HTTP_403_FORBIDDEN,
                )

            if user.approval_status == "REJECTED":
                return Response(
                    {
                        "error": "Your account approval was rejected, please contact our team"
                    },
                    status=status.HTTP_403_FORBIDDEN,
                )

            if user.approval_status == "APPROVED":  # Approved users can login & get access token

                refresh = RefreshToken.for_user(user)  # Generating the access token (JWT)

                return Response(
                    {
                        "message": "Login Success!",
                        "refresh": str(refresh),
                        "access": str(refresh.access_token),
                        "username": user.username,
                        "role": user.role,
                    },
                    status=status.HTTP_200_OK,
                )

            return Response(
                {
                    "Message":"Can't Log In right now!"
                }, status=status.HTTP_403_FORBIDDEN
            )
            

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )
