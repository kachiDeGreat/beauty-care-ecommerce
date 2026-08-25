import { createSlice, PayloadAction } from '@reduxjs/toolkit';

/* ── Simplified user model for B2C beauty store ── */

export interface CustomerAddress {
  streetNumber: string;
  streetName: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
}

export interface PrimaryInformation {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  userType: 'customer' | 'admin';
  nameInitials: string;
  uniqueIdentifier: string;
  photoUrl: string;
  isLoggedIn: boolean;
  dateOfCreation: string;
}

export interface UserState {
  providerId: string | null;
  uid: string | null;
  primaryInformation: PrimaryInformation | null;
  address: CustomerAddress | null;
  isLoggedIn: boolean;
}

/* ── LocalStorage helpers ── */
const loadUserFromLocalStorage = (): UserState => {
  try {
    const serialized = localStorage.getItem('nerves_user');
    if (!serialized) return defaultState();
    return JSON.parse(serialized) as UserState;
  } catch {
    return defaultState();
  }
};

function defaultState(): UserState {
  return {
    providerId: null,
    uid: null,
    primaryInformation: null,
    address: null,
    isLoggedIn: false,
  };
}

const initialState: UserState = loadUserFromLocalStorage();

/* ── Payload types ── */
interface SetUserPayload {
  providerId: string;
  uid: string;
  primaryInformation: PrimaryInformation;
  address?: CustomerAddress;
}

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<SetUserPayload>) => {
      state.providerId = action.payload.providerId;
      state.uid = action.payload.uid;
      state.primaryInformation = action.payload.primaryInformation;
      state.address = action.payload.address || null;
      state.isLoggedIn = true;
      localStorage.setItem('nerves_user', JSON.stringify(state));
    },

    clearUser: (state) => {
      state.providerId = null;
      state.uid = null;
      state.primaryInformation = null;
      state.address = null;
      state.isLoggedIn = false;
      localStorage.removeItem('nerves_user');
    },

    updatePrimaryInformationS: (state, action: PayloadAction<Partial<PrimaryInformation>>) => {
      if (state.primaryInformation) {
        state.primaryInformation = { ...state.primaryInformation, ...action.payload };
        localStorage.setItem('nerves_user', JSON.stringify(state));
      }
    },

    updateAddress: (state, action: PayloadAction<Partial<CustomerAddress>>) => {
      state.address = { ...(state.address || {} as CustomerAddress), ...action.payload };
      localStorage.setItem('nerves_user', JSON.stringify(state));
    },
  },
});

export const {
  setUser,
  clearUser,
  updatePrimaryInformationS,
  updateAddress,
} = userSlice.actions;

// Keep legacy export alias
export const updateLocationS = updateAddress;

export default userSlice.reducer;