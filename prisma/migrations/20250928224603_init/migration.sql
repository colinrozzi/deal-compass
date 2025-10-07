-- CreateTable
CREATE TABLE "CapitalProvider" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "website" TEXT,
    "location" TEXT,
    "description" TEXT,
    "checkSizeMin" INTEGER,
    "checkSizeMax" INTEGER,
    "ebitdaMin" INTEGER,
    "ebitdaMax" INTEGER,
    "revenueMin" INTEGER,
    "revenueMax" INTEGER,
    "financingTypes" TEXT NOT NULL,
    "institutionTypes" TEXT NOT NULL,
    "sectors" TEXT NOT NULL,
    "scenarios" TEXT NOT NULL,
    "instruments" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
