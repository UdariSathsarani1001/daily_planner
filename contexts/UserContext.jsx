import { createContext, useEffect, useState } from "react";
import { account } from "../lib/appwrite";
import { ID } from "react-native-appwrite";

export const UserContext = createContext();

export function UserProvider({ children }) {
    const [user, setUser] = useState(null);
    const [authChecked, setAuthChecked] = useState(false);

    async function login(username, password) {
        try {
            await account.createEmailPasswordSession(username, password);
            const response = await account.get();
            setUser(response);
            console.log("User logged in:", response);
        } catch (error) {
            throw Error("Error logging in user: " + error.message);
        }

    }

    async function register(username, password) {
        try {
            await account.create(ID.unique(), username, password);
            await login(username, password);
        } catch (error) {
            throw Error("Error registering user: " + error.message);
        }
        
    }

    async function logout() {
        await account.deleteSession("current");
        setUser(null);
    }

    async function getInitialUserValue() {
        try {
            const response = await account.get();
            setUser(response);
        } catch (error) {
            setUser(null);
        } finally {
            setAuthChecked(true);
        }
    }

    useEffect(() => {
        getInitialUserValue();
    }, [])
  return (
    <UserContext.Provider value={{user, login, register, logout, authChecked}}>
      {children}
    </UserContext.Provider>
  );
}