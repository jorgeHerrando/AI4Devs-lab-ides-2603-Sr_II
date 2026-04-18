import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import { createApp } from './app';

dotenv.config();
const prismaClient = new PrismaClient();

const port = 3010;

export const app = createApp({ prismaClient });

if (require.main === module) {
  app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
  });
}
