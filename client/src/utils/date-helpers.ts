export const formatDate = (dateString: string): string => {
  if (!dateString) return "";
  return dateString.split("T")[0];
};
