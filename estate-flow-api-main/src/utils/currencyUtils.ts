// Currency conversion utility for Indian Real Estate
// Prices are now stored in INR (Indian Rupees) as base currency
// For reference, conversion rate: 1 USD ≈ 83 INR (for display purposes only)

const INR_TO_USD_RATE = 1/83; // For reference display only

export const convertInrToUsd = (inrAmount: number): number => {
  return Math.round(inrAmount * INR_TO_USD_RATE);
};

export const formatIndianCurrency = (inrAmount: number): string => {
  // Format in Indian numbering system (lakhs and crores)
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(inrAmount);
};

export const formatIndianCurrencyWithUnits = (inrAmount: number): string => {
  if (inrAmount >= 10000000) { // 1 crore or more
    const crores = inrAmount / 10000000;
    return `₹${crores.toFixed(2)} Cr`;
  } else if (inrAmount >= 100000) { // 1 lakh or more
    const lakhs = inrAmount / 100000;
    return `₹${lakhs.toFixed(2)} L`;
  } else if (inrAmount >= 1000) { // 1 thousand or more
    const thousands = inrAmount / 1000;
    return `₹${thousands.toFixed(0)}K`;
  } else {
    return `₹${inrAmount.toLocaleString('en-IN')}`;
  }
};

export const formatPropertyPrice = (inrPrice: number, status: string): string => {
  const formattedPrice = formatIndianCurrencyWithUnits(inrPrice);
  return status === "Rent" ? `${formattedPrice}/month` : formattedPrice;
};

// For reference display (showing USD equivalent)
export const formatUsdReference = (inrAmount: number): string => {
  const usdAmount = convertInrToUsd(inrAmount);
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(usdAmount);
};