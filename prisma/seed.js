/* eslint-disable @typescript-eslint/no-require-imports */
const { PrismaClient } = require('./../src/generated/prisma');

const prisma = new PrismaClient();

const providers = [
  {
    name: 'Atlas Capital Partners',
    website: 'https://atlascapitalpartners.com',
    location: 'New York, NY',
    description: 'Lower middle-market sponsor focused on buyouts and recapitalizations.',
    checkSizeMin: 5000000,
    checkSizeMax: 25000000,
    ebitdaMin: 3,
    ebitdaMax: 12,
    revenueMin: 20,
    revenueMax: 150,
    financingTypes: JSON.stringify(['Equity', 'Majority Equity', 'Minority Equity']),
    institutionTypes: JSON.stringify(['Sponsor']),
    sectors: JSON.stringify(['Business Services', 'Healthcare', 'Industrial']),
    scenarios: JSON.stringify(['Buyout', 'Recapitalization', 'Growth Equity']),
    instruments: JSON.stringify(['Common Equity', 'Preferred Equity'])
  },
  {
    name: 'HarborPoint Credit',
    website: 'https://harborpointcredit.com',
    location: 'Chicago, IL',
    description: 'Direct lender offering cash-flow based debt solutions.',
    checkSizeMin: 7000000,
    checkSizeMax: 40000000,
    ebitdaMin: 5,
    ebitdaMax: 18,
    revenueMin: 30,
    revenueMax: 200,
    financingTypes: JSON.stringify(['Debt', 'Unitranche', 'Mezzanine']),
    institutionTypes: JSON.stringify(['Direct Lender']),
    sectors: JSON.stringify(['Software', 'Healthcare', 'Manufacturing']),
    scenarios: JSON.stringify(['LBO', 'Acquisition Finance', 'Refinancing']),
    instruments: JSON.stringify(['Unitranche Facility', 'Second Lien', 'Mezzanine'])
  },
  {
    name: 'Summit Ridge Bank',
    website: 'https://summitridgebank.com',
    location: 'San Francisco, CA',
    description: 'Commercial bank with flexible senior and revolver facilities.',
    checkSizeMin: 3000000,
    checkSizeMax: 20000000,
    ebitdaMin: 2,
    ebitdaMax: 10,
    revenueMin: 15,
    revenueMax: 120,
    financingTypes: JSON.stringify(['Debt', 'Credit Facility']),
    institutionTypes: JSON.stringify(['Bank']),
    sectors: JSON.stringify(['Technology', 'Consumer', 'Logistics']),
    scenarios: JSON.stringify(['Acquisition Finance', 'Working Capital']),
    instruments: JSON.stringify(['Senior Revolver', 'Term Loan A', 'Term Loan B'])
  },
  {
    name: 'Blue Horizon Mezzanine',
    website: 'https://bluehorizonmezz.com',
    location: 'Dallas, TX',
    description: 'Hybrid capital provider for expansion and leveraged transactions.',
    checkSizeMin: 4000000,
    checkSizeMax: 15000000,
    ebitdaMin: 3,
    ebitdaMax: 15,
    revenueMin: 25,
    revenueMax: 180,
    financingTypes: JSON.stringify(['Hybrid', 'Mezzanine', 'Convertible']),
    institutionTypes: JSON.stringify(['Direct Lender']),
    sectors: JSON.stringify(['Energy Services', 'Industrial', 'Business Services']),
    scenarios: JSON.stringify(['Growth Capital', 'LBO', 'Recapitalization']),
    instruments: JSON.stringify(['Convertible Notes', 'Subordinated Debt'])
  },
  {
    name: 'Northwind Capital Partners',
    website: 'https://northwindcapital.com',
    location: 'Boston, MA',
    description: 'Equity sponsor targeting upper middle-market platforms.',
    checkSizeMin: 20000000,
    checkSizeMax: 75000000,
    ebitdaMin: 10,
    ebitdaMax: 25,
    revenueMin: 80,
    revenueMax: 350,
    financingTypes: JSON.stringify(['Equity', 'Majority Equity']),
    institutionTypes: JSON.stringify(['Sponsor']),
    sectors: JSON.stringify(['Healthcare', 'Technology', 'Financial Services']),
    scenarios: JSON.stringify(['Buyout', 'Carve-out', 'Growth Equity']),
    instruments: JSON.stringify(['Common Equity', 'Preferred Equity'])
  }
];

async function main() {
  await prisma.capitalProvider.deleteMany();
  await prisma.capitalProvider.createMany({ data: providers });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
