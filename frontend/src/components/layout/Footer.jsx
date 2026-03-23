// frontend/src/components/layout/Footer.jsx
const Footer = () => {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="bg-white border-t border-gray-200 py-4 px-6">
      <div className="text-center text-sm text-gray-500">
        <p>&copy; {currentYear} FusionBooks ERP System. All rights reserved.</p>
        <p className="text-xs mt-1">Version 1.0.0</p>
      </div>
    </footer>
  );
};

export default Footer;