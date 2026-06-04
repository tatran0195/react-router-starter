import { createContext } from "react-router"

export const envContext = createContext<Env>(process.env as unknown as Env)
