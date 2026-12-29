// 超链接组件
const CustomLink = (props) => {
  const { text, to = "", iconDom } = props;

  // 检查链接
  const url =
    to.startsWith("http://") ||
    to.startsWith("https://") ||
    to.startsWith("mailto")
      ? to
      : `//${to}`;

  return (
    <a className="link" title={text} href={url} target="_blank" rel="noopener noreferrer">
      {iconDom}
      {text}
    </a>
  );
};

export default CustomLink;
