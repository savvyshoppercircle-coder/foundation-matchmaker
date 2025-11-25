export default function LoadingSpinner({ size = 'medium' }) {
  const sizes = {
    small: 'w-4 h-4',
    medium: 'w-8 h-8',
    large: 'w-12 h-12'
  };

  return (
    <div className={`animate-spin rounded-full border-b-2 border-purple-600 ${sizes[size]}`}></div>
  );
}