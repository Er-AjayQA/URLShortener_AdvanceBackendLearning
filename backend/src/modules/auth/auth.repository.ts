import { measureQuery } from "../../common/helpers/measureQuery.js";
import { prisma } from "../../lib/prisma.js";
import { IAuthRepository } from "./auth.interface.js";
import { RegisterUserType } from "./auth.types.js";

export class AuthRepository implements IAuthRepository {
  async findUserByEmail(email: string) {
    return await measureQuery("user.findUserByEmail", () =>
      prisma.user.findUnique({ where: { email } }),
    );
  }

  async findUserById(userId: string) {
    return await measureQuery("user.findUserById", () =>
      prisma.user.findUnique({ where: { id: userId } }),
    );
  }

  async createUser(data: RegisterUserType) {
    return await measureQuery("user.createUser", () =>
      prisma.user.create({ data }),
    );
  }
}
