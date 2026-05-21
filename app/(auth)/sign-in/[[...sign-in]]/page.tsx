import { SignIn } from '@clerk/nextjs';

// YE HAI SAHI TAREEKA — SERVER COMPONENT ME
export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect_url?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const redirectUrl = resolvedSearchParams.redirect_url || '/my-tree';

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 dark:from-neutral-900 dark:to-neutral-800 text-neutral-900 dark:text-neutral-100 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2 bg-clip-text text-transparent bg-gradient-to-r to-emerald-500">
            Welcome to TreeBio🌳
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Please sign in to continue. If you don&apos;t have an account, you can create one.
          </p>
        </div>

        <div className="bg-white dark:bg-neutral-800 rounded-2xl shadow-2xl p-8 border border-gray-200 dark:border-neutral-700">
          <SignIn
            path="/sign-in"
            routing="path"
            signUpUrl="/sign-up"
            afterSignInUrl={redirectUrl}
            afterSignUpUrl={redirectUrl}
            appearance={{
              elements: {
                formButtonPrimary: 
                  'bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-700 hover:to-emerald-600 text-white font-semibold py-3 rounded-lg',
                footerActionLink: 'text-green-600 hover:text-green-700 font-semibold',
              },
            }}
          />
        </div>

        <p className="text-center mt-6 text-sm text-gray-500 dark:text-gray-400">
          Your bio link, your way.
        </p>
      </div>
    </div>
  );
}












































