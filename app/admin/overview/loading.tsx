import { Loader2 } from 'lucide-react'
import React from 'react'

const LoadingPage = () => {
  return (
    <div className='flex items-center justify-center min-h-screen'>
        <Loader2 className='h-12 w-12 animate-spin text-emerald-500' />
    </div>
  )
}


//  suspense: The loading.tsx file is automatically used by Next.js when the route’s page.tsx is a server component or wrapped in <Suspense> 
//export default async function OverviewPage() {
  //const stats = await fetchStats(); // Takes time
 // return <div>{/* Render stats */}</div>;
//}
//
//

export default LoadingPage