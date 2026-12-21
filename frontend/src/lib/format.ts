export const formatPrice = (amount: number) =>
  `৳${new Intl.NumberFormat("en-BD").format(amount)}`;

export const discountPercent = (price: number, discountPrice: number | null) =>
  discountPrice && discountPrice < price ? Math.round(((price - discountPrice) / price) * 100) : 0;
