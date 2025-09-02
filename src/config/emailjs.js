export const emailjsConfig = {
  serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID || "service_j87md9s",
  templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID || "template_rndq99s",
  publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY || "Ku_ulZFzp_8mCFnAx",
};

export const initEmailJS = () => {
  if (typeof window !== "undefined") {
    console.log("EmailJS configuration loaded:", {
      serviceId: emailjsConfig.serviceId,
      templateId: emailjsConfig.templateId,
      publicKey: emailjsConfig.publicKey,
    });
  }
};
