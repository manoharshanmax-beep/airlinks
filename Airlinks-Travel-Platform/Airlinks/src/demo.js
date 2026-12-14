export const rates = {
  "jaffna-sea": 21900, "alibaug-sea": 6500,
  "maldives-honeymoon-bliss": 98900, "bali-discovery": 62900,
  "european-capitals": 189900, "dubai-luxury-weekend": 54900,
  "paris-stay": 89900, "bali-beach": 41900, "tokyo-stay": 95900,
  "reykjavik-ring-road": 129900, "dubai-resort": 65900,
  "bangkok-phuket": 35900, "florida-stem": 169900
};
export const rupees = n => "₹" + n.toLocaleString("en-IN");
export const fare = (id, adults, children) =>
  rates[id] * (Number(adults) + Number(children || 0) / 2);
