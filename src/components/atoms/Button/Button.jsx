import './Button.css';

const Button = ({ children, onClick, type = 'button', variant = 'primary', className = '', disabled = false }) => {
  return (
    <button 
      type={type} 
      onClick={onClick} 
      className={`btn btn-${variant} ${className}`}
      disabled={disabled}
    >
      {children}
    </button>
  );
};

export default Button;
