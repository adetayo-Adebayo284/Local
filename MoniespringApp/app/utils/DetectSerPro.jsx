export const DetectServiceProvider = (inputValue, serviceProviders) => {
  const digitsOnly = inputValue.replace(/[^\d]/g, "").slice(0, 11);

  const detectNetwork = (prefix) => {
    return serviceProviders.find(
      (provider) => (provider.prefixes || []).includes(prefix)
    );
  };

  if (digitsOnly.length === 11) {
    const prefix4 = digitsOnly.slice(0, 4);
    const prefix5 = digitsOnly.slice(0, 5);
    return detectNetwork(prefix5) || detectNetwork(prefix4) || null;
  }

  return null;
};
