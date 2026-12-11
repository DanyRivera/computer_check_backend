import bcrypt from "bcrypt";

export const hashPassword = async (password: string) => {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
}


export const validatePassword = async (hashedPassword: string, password: string) => {
    return await bcrypt.compare(password, hashedPassword);
}