export interface SampleDataset {
  id: string;
  name: string;
  badge: string;
  description: string;
  records: number;
  columns: number;
  csvContent: string;
}

export const SAMPLE_DATASETS: SampleDataset[] = [
  {
    id: 'customer-churn',
    name: 'Telecom & Banking Customer Churn',
    badge: 'Recommended for ML Auditing',
    description: 'Realistic customer churn data exhibiting missing values, duplicate entries, extreme income scale differences, and target imbalance.',
    records: 48,
    columns: 9,
    csvContent: `CustomerID,Age,AnnualIncome,CreditScore,TenureMonths,ContractType,PaymentMethod,TotalCharges,Churned
CUST-1001,34,68000,720,24,One-Year,Electronic Check,2150.50,No
CUST-1002,45,115000,790,48,Two-Year,Bank Transfer,4890.00,No
CUST-1003,23,32000,610,6,Month-to-Month,Electronic Check,450.25,Yes
CUST-1004,52,,680,36,One-Year,Credit Card,3120.00,No
CUST-1005,29,54000,710,12,Month-to-Month,Electronic Check,890.40,No
CUST-1006,61,142000,810,60,Two-Year,Bank Transfer,7650.00,No
CUST-1007,38,49000,590,8,Month-to-Month,,620.10,Yes
CUST-1008,41,87000,,18,One-Year,Credit Card,1540.80,No
CUST-1009,28,41000,660,14,Month-to-Month,Electronic Check,1100.00,No
CUST-1010,50,98000,740,42,Two-Year,Bank Transfer,4200.50,No
CUST-1011,33,62000,705,22,One-Year,Credit Card,1980.20,No
CUST-1012,58,165000,830,58,Two-Year,Bank Transfer,8120.00,No
CUST-1013,22,28000,580,3,Month-to-Month,Electronic Check,290.00,Yes
CUST-1014,47,,760,30,One-Year,Credit Card,2740.00,No
CUST-1015,36,73000,695,19,Month-to-Month,Electronic Check,1450.60,No
CUST-1016,64,185000,840,65,Two-Year,Bank Transfer,9200.00,No
CUST-1017,31,51000,630,9,Month-to-Month,,780.25,No
CUST-1018,43,89000,750,28,One-Year,Credit Card,2600.00,No
CUST-1019,25,36000,620,7,Month-to-Month,Electronic Check,540.90,Yes
CUST-1020,53,105000,770,45,Two-Year,Bank Transfer,4950.00,No
CUST-1003,23,32000,610,6,Month-to-Month,Electronic Check,450.25,Yes
CUST-1021,39,78000,715,26,One-Year,Credit Card,2350.10,No
CUST-1022,48,122000,785,50,Two-Year,Bank Transfer,5600.00,No
CUST-1023,26,38000,640,11,Month-to-Month,Electronic Check,820.00,No
CUST-1024,55,134000,,52,Two-Year,Credit Card,6100.40,No
CUST-1025,32,59000,690,16,Month-to-Month,Electronic Check,1240.00,No
CUST-1026,60,175000,825,62,Two-Year,Bank Transfer,8800.00,No
CUST-1027,37,64000,670,15,One-Year,,1320.50,No
CUST-1028,42,91000,745,32,One-Year,Credit Card,2950.00,No
CUST-1029,27,43000,655,13,Month-to-Month,Electronic Check,980.30,No
CUST-1030,51,110000,780,47,Two-Year,Bank Transfer,5200.00,No
CUST-1031,35,71000,710,21,One-Year,Credit Card,1890.00,No
CUST-1032,57,155000,815,55,Two-Year,Bank Transfer,7400.00,No
CUST-1033,24,31000,605,5,Month-to-Month,Electronic Check,410.00,Yes
CUST-1034,46,,755,29,One-Year,Credit Card,2520.80,No
CUST-1035,30,56000,685,17,Month-to-Month,Electronic Check,1310.00,No
CUST-1036,63,195000,845,68,Two-Year,Bank Transfer,9800.00,No
CUST-1010,50,98000,740,42,Two-Year,Bank Transfer,4200.50,No
CUST-1037,40,82000,725,25,One-Year,Credit Card,2210.00,No
CUST-1038,49,128000,795,51,Two-Year,Bank Transfer,5850.00,No
CUST-1039,28,45000,665,14,Month-to-Month,Electronic Check,1050.00,No
CUST-1040,54,140000,805,54,Two-Year,Credit Card,6400.00,No
CUST-1041,33,65000,700,20,One-Year,Credit Card,1780.00,No
CUST-1042,59,168000,820,59,Two-Year,Bank Transfer,8250.00,No
CUST-1043,21,26000,570,2,Month-to-Month,Electronic Check,190.00,Yes
CUST-1044,44,94000,,31,One-Year,Credit Card,2800.00,No
CUST-1045,36,75000,720,23,Month-to-Month,,1650.00,No
CUST-1003,23,32000,610,6,Month-to-Month,Electronic Check,450.25,Yes`
  },
  {
    id: 'housing-prices',
    name: 'Real Estate & Housing Prices',
    badge: 'Regression & Outliers',
    description: 'Property sales dataset with varying living areas, year built, garage capacities, and high-value luxury outliers.',
    records: 40,
    columns: 8,
    csvContent: `PropertyID,SquareFeet,Bedrooms,Bathrooms,YearBuilt,Neighborhood,GarageCars,SalePrice
PROP-01,1520,3,2.0,1995,Northside,2,245000
PROP-02,2100,4,2.5,2005,West End,2,340000
PROP-03,1150,2,1.0,1978,Downtown,1,185000
PROP-04,3200,5,3.5,2018,Highland Park,3,580000
PROP-05,1780,3,2.0,2001,Northside,2,275000
PROP-06,2450,4,3.0,2012,West End,,395000
PROP-07,980,2,1.0,1965,Downtown,1,155000
PROP-08,4100,5,4.5,2021,Highland Park,3,1250000
PROP-09,1650,3,2.0,1998,Northside,2,260000
PROP-10,2250,4,2.5,2008,West End,2,365000
PROP-11,1300,2,1.5,1985,Downtown,1,198000
PROP-12,2950,4,3.0,2016,Highland Park,3,520000
PROP-13,1820,3,2.0,2003,Northside,2,285000
PROP-14,2600,4,3.0,2014,West End,2,420000
PROP-15,1050,2,1.0,1972,Downtown,1,170000
PROP-16,3600,5,4.0,2019,Highland Park,3,690000
PROP-17,1590,3,2.0,1996,Northside,2,252000
PROP-18,2180,4,2.5,2006,West End,,350000
PROP-19,1220,2,1.0,1980,Downtown,1,190000
PROP-20,3350,5,3.5,2017,Highland Park,3,610000
PROP-03,1150,2,1.0,1978,Downtown,1,185000
PROP-21,1720,3,2.0,2000,Northside,2,268000
PROP-22,2380,4,3.0,2010,West End,2,380000
PROP-23,1100,2,1.0,1975,Downtown,1,178000
PROP-24,3800,5,4.0,2020,Highland Park,3,740000
PROP-25,1890,3,2.0,2004,Northside,2,295000
PROP-26,2700,4,3.5,2015,West End,2,440000
PROP-27,950,2,1.0,1960,Downtown,1,148000
PROP-28,4500,6,5.0,2022,Highland Park,4,1450000
PROP-29,1610,3,2.0,1997,Northside,2,255000
PROP-30,2300,4,2.5,2009,West End,2,370000
PROP-31,1280,2,1.5,1982,Downtown,1,195000
PROP-32,3100,4,3.5,2018,Highland Park,3,560000
PROP-33,1850,3,2.0,2002,Northside,,288000
PROP-34,2500,4,3.0,2013,West End,2,405000
PROP-35,1020,2,1.0,1970,Downtown,1,165000
PROP-36,3450,5,3.5,2019,Highland Park,3,630000
PROP-37,1680,3,2.0,1999,Northside,2,264000
PROP-38,2220,4,2.5,2007,West End,2,358000
PROP-39,1180,2,1.0,1979,Downtown,1,188000`
  },
  {
    id: 'healthcare-risk',
    name: 'Healthcare & Clinical Risk Registry',
    badge: 'Clinical Imbalance',
    description: 'Medical health vitals with cholesterol, blood pressure, BMI, missing values, and low-incidence high-risk cardiac events.',
    records: 36,
    columns: 8,
    csvContent: `PatientID,Age,Gender,SystolicBP,Cholesterol,BMI,Smoker,CardioRiskEvent
PT-901,54,Male,138,245,28.4,Yes,No
PT-902,62,Female,155,280,32.1,No,Yes
PT-903,41,Female,120,195,22.6,No,No
PT-904,70,Male,,310,29.8,Yes,Yes
PT-905,38,Male,118,185,24.2,No,No
PT-906,58,Female,142,,31.0,No,No
PT-907,49,Male,130,220,26.5,Yes,No
PT-908,66,Female,160,295,34.2,No,Yes
PT-909,44,Male,124,205,25.1,No,No
PT-910,52,Female,135,230,27.8,Yes,No
PT-911,60,Male,148,270,30.5,Yes,No
PT-912,36,Female,115,175,21.9,No,No
PT-913,68,Male,158,,33.0,Yes,Yes
PT-914,46,Female,126,210,24.8,No,No
PT-915,55,Male,140,250,28.9,No,No
PT-916,63,Female,150,275,31.7,No,No
PT-917,42,Male,122,198,23.5,Yes,No
PT-918,73,Male,,325,30.2,Yes,Yes
PT-919,39,Female,119,188,22.4,No,No
PT-920,57,Male,144,260,29.3,No,No
PT-921,50,Female,132,225,27.1,No,No
PT-922,65,Male,156,288,32.8,Yes,Yes
PT-923,43,Female,123,202,23.9,No,No
PT-924,59,Male,146,268,30.1,Yes,No
PT-925,37,Female,116,180,22.1,No,No
PT-926,71,Female,162,305,33.5,No,Yes
PT-927,48,Male,128,218,26.2,No,No
PT-928,56,Female,138,248,28.6,Yes,No
PT-929,64,Male,152,282,31.4,No,No
PT-930,40,Female,121,192,23.1,No,No
PT-931,69,Male,159,315,32.6,Yes,Yes
PT-932,45,Female,125,208,25.4,No,No
PT-933,53,Male,136,238,28.1,No,No
PT-934,61,Female,149,272,30.9,No,No
PT-935,47,Male,129,215,25.8,Yes,No
PT-901,54,Male,138,245,28.4,Yes,No`
  }
];
