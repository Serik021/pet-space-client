import { PetTypes } from '@tabs/pet/models/pet/pet-types.enum';
import { API } from './environment.common';

export const apiLinks = (baseUrl: string): API => ({
  auth: {
    login: baseUrl + '/auth/login',
    register: baseUrl + '/auth/register',
    externalLogin: baseUrl + '/auth/external-login',
    refreshToken: baseUrl + '/auth/refresh-token',
    revokeToken: baseUrl + '/auth/revoke-token',
    verifyEmail: baseUrl + '/auth/verify-email',
    resendValidationCode: baseUrl + '/auth/resend-validation-code',
    forgotPassword: baseUrl + '/auth/forgot-password',
    resetPassword: baseUrl + '/auth/reset-password',
  },
  places: {
    countries: baseUrl + '/places/countries',
    cities: baseUrl + '/places/cities',
  },
  userProfile: {
    userProfile: baseUrl + '/user-profile',
  },
  pet: {
    petProfile: baseUrl + '/pet',
    petTypes: baseUrl + '/pet/types',
    petBreeds: (petType: PetTypes) => baseUrl + `/pet/${petType}/breeds`,
    petGenders: (petType: PetTypes) => baseUrl + `/pet/${petType}/genders`,
    petColors: (petType: PetTypes) => baseUrl + `/pet/${petType}/colors`,
    myPets: baseUrl + '/pet/my-pets',
    replaceImage: (petProfileId: string) => baseUrl + `/pet/${petProfileId}/ReplaceImage`,
  },
  images: {
    userProfile: baseUrl + '/images/user-profile',
    imageById: (imageId: string) => baseUrl + `/images/${imageId}`,
  },
  medicalEvent: {
    eventById: baseUrl + '/medical-event',
    eventList: baseUrl + '/medical-event/events',
    createEvent: (petId: string) => baseUrl + `/medical-event/${petId}`,
    updateEvent: (eventId: string) => baseUrl + `/medical-event/${eventId}`,
    deleteEvent: (eventId: string) => baseUrl + `/medical-event/${eventId}`,
    notification: (eventId: string) => baseUrl + `/medical-event/${eventId}/notification`,
    notificationById: (eventId: string, notificationId: string) =>
      baseUrl + `/medical-event/${eventId}/notification/${notificationId}`,
  },
  pushNotifications: {
    subscribe: baseUrl + '/subscriptions',
  },
});
