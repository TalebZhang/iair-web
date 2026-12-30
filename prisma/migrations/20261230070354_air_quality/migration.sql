-- AlterTable
ALTER TABLE "CityData" ADD COLUMN "aqi" INTEGER;
ALTER TABLE "CityData" ADD COLUMN "humidity" REAL;
ALTER TABLE "CityData" ADD COLUMN "pm10" REAL;
ALTER TABLE "CityData" ADD COLUMN "pm25" REAL;

-- CreateTable
CREATE TABLE "Favorite" (
    "userId" TEXT NOT NULL,
    "cityId" TEXT NOT NULL,
    "maxAqi" INTEGER,
    "maxPm25" REAL,
    "alerted" BOOLEAN NOT NULL DEFAULT false,

    PRIMARY KEY ("userId", "cityId"),
    CONSTRAINT "Favorite_cityId_fkey" FOREIGN KEY ("cityId") REFERENCES "City" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PushDevice" (
    "endpoint" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "subscription" TEXT NOT NULL
);
