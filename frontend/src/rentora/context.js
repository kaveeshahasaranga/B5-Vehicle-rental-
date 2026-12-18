import { createContext, useContext } from 'react';
export const RentalContext = createContext(null);
export const useRental = () => useContext(RentalContext);
