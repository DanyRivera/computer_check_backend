import jwt from "jsonwebtoken";

export const createJWT = (id: number): string => {

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
        throw new Error("JWT_SECRET no está definido en las variables de entorno");
    }

    return jwt.sign({ id }, jwtSecret, { expiresIn: "1d" })
}

export const verifyJWT = (token: string) => {
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
        throw new Error("JWT_SECRET no está definido en las variables de entorno");
    }

    return jwt.verify(token, jwtSecret) as {id: number}
}