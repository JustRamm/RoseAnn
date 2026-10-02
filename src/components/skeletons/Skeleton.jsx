export const Skeleton = ({ width = '100%', height = '20px', borderRadius = '2px', margin = '0', style = {} }) => {
  return (
    <div
      className="skeleton"
      style={{
        width,
        height,
        borderRadius,
        margin,
        ...style
      }}
    />
  );
};

export default Skeleton;
