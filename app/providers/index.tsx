// // app/providers/index.tsx
// 'use client';

// import { QueryClientProvider } from './QueryClientProvider';
// import { AntdRegistry } from '@ant-design/nextjs-registry';
// import { ReactNode } from 'react';

// interface ProvidersProps {
//   children: ReactNode;
// }

// export function Providers({ children }: ProvidersProps) {
//   return (
//     <QueryClientProvider>
//       <AntdRegistry>{children}</AntdRegistry>
//     </QueryClientProvider>
//   );
// }