const paths = {
  pin: <path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.500a2.500 2.500 0 0 1 0 5Z" fill="currentColor" stroke="none" />,
  phone: <path d="M6.600 10.800a15 15 0 0 0 6.600 6.600l2.200-2.200a1 1 0 0 1 1-.25 11 11 0 0 0 3.600.6 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.500a1 1 0 0 1 1 1c0 1.250.2 2.450.6 3.600a1 1 0 0 1-.25 1Z" fill="currentColor" stroke="none" />,
  mail: <path d="M3 5h18v2l-9 6-9-6Zm0 4.300 9 6 9-6V19H3Z" fill="currentColor" stroke="none" />,
  search: <><circle cx="10" cy="10" r="7" /><path d="m15.500 15.500 6 6" /></>,
  heart: <path d="M12 21S3 14.500 3 8.500A4.800 4.800 0 0 1 12 6a4.800 4.800 0 0 1 9 2.500C21 14.500 12 21 12 21Z" />,
  bag: <><rect x="2.500" y="4" width="19" height="16.500" rx="1" /><path d="M8 9c0 5 8 5 8 0" /></>,
  user: <><circle cx="12" cy="12" r="10" /><circle cx="12" cy="9.500" r="3.500" /><path d="M5.500 19c1-7 12-7 13 0" /></>,
  menu: <path d="M2 6h20M2 12h20M2 18h20" />,
  close: <path d="m4 4 16 16M20 4 4 20" />,
  left: <path d="m15 5-7 7 7 7" />,
  right: <path d="m9 5 7 7-7 7" />,
  up: <path d="m5 15 7-7 7 7" />,
  down: <path d="m5 9 7 7 7-7" />,
  truck: <path d="M2 6h12v3h4l4 4v4h-2a2.500 2.500 0 0 1-5 0H9a2.500 2.500 0 0 1-5 0H2Zm14 5v2h4l-2-2ZM5 9.500v2h4v2l3.200-3L9 7.500v2Z" fill="currentColor" stroke="none" fillRule="evenodd" />,
  box: <path d="M5 3h14l2 4v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Zm1 12v3h5v-3Z" fill="currentColor" stroke="none" fillRule="evenodd" />,
}

export default function Icon({ name, size = 24, className = '', fill = 'none' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {paths[name]}
    </svg>
  )
}
