// EmailJS Configuration
// You need to set up EmailJS at https://www.emailjs.com/

export const emailjsConfig = {
  // Your EmailJS credentials
  serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID || 'service_j87md9s',
  templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID || 'template_rndq99s',
  publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY || 'Ku_ulZFzp_8mCFnAx'
};

// EmailJS initialization
export const initEmailJS = () => {
  if (typeof window !== 'undefined') {
    // EmailJS will be initialized when the component loads
    console.log('EmailJS configuration loaded:', {
      serviceId: emailjsConfig.serviceId,
      templateId: emailjsConfig.templateId,
      publicKey: emailjsConfig.publicKey
    });
  }
};
