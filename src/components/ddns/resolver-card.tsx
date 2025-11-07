"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { ArrowRightCircle, CheckCircle, Loader2, PlusCircle, RefreshCw, Search, XCircle } from 'lucide-react';
import { useAccount } from 'wagmi';
import { useAuth, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { initiateAnonymousSignIn } from '@/firebase/non-blocking-login';
import { addDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection, query, where, getDocs, doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

type ResultState = {
  type: 'success' | 'info' | 'error';
  message: string;
} | null;

export function ResolverCard() {
  const [domainName, setDomainName] = useState('');
  const [ipAddress, setIpAddress] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ResultState>(null);

  const { address: connectedWallet } = useAccount();
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  useEffect(() => {
    if (!isUserLoading && !user) {
      initiateAnonymousSignIn(auth);
    }
  }, [isUserLoading, user, auth]);

  const handleAction = async (action: 'register' | 'update' | 'resolve') => {
    if (!connectedWallet) {
      toast({
        variant: "destructive",
        title: "Wallet Not Connected",
        description: "Please connect your wallet to perform this action.",
      });
      return;
    }

    if (!domainName) {
      toast({
        variant: "destructive",
        title: "Domain Name Required",
        description: "Please enter a domain name.",
      });
      return;
    }
    
    setIsLoading(true);
    setResult(null);

    try {
      const domainCollection = collection(firestore, 'domainRecords');
      const q = query(domainCollection, where("domainName", "==", domainName));
      const querySnapshot = await getDocs(q);
      const existingDoc = querySnapshot.docs.length > 0 ? querySnapshot.docs[0] : null;

      switch (action) {
        case 'register':
          if (existingDoc) {
            setResult({ type: 'error', message: 'Domain is already registered.' });
          } else {
            if (!ipAddress) {
              setResult({ type: 'error', message: 'IP address is required for registration.' });
              break;
            }
            const newRecord = {
              domainName,
              ipAddress,
              ownerWallet: connectedWallet,
              registrationDate: new Date().toISOString(),
            };
            await addDocumentNonBlocking(domainCollection, newRecord);
            setResult({ type: 'success', message: 'Domain registered successfully.' });
          }
          break;
        case 'update':
          if (!existingDoc) {
            setResult({ type: 'error', message: 'Domain not found.' });
          } else if (existingDoc.data().ownerWallet.toLowerCase() !== connectedWallet.toLowerCase()) {
            setResult({ type: 'error', message: 'Unauthorized: You are not the owner.' });
          } else {
            if (!ipAddress) {
              setResult({ type: 'error', message: 'IP address is required for update.' });
              break;
            }
            const docRef = doc(firestore, 'domainRecords', existingDoc.id);
            await updateDocumentNonBlocking(docRef, { ipAddress });
            setResult({ type: 'success', message: 'Domain updated successfully.' });
          }
          break;
        case 'resolve':
          if (!existingDoc) {
            setResult({ type: 'error', message: 'Domain not found.' });
          } else {
            const data = existingDoc.data();
            setResult({
              type: 'info',
              message: `Resolved: ${data.domainName} → ${data.ipAddress}`,
            });
          }
          break;
      }
    } catch (e: any) {
       setResult({ type: 'error', message: e.message || 'An unexpected error occurred.' });
    } finally {
      setIsLoading(false);
    }
  };

  const ResultIcon = () => {
    if (!result) return null;
    if (result.type === 'success') {
      return <CheckCircle className="h-5 w-5 text-green-400" />;
    }
     if (result.type === 'error') {
      return <XCircle className="h-5 w-5 text-red-400" />;
    }
    if (result.type === 'info') {
      return <Search className="h-5 w-5 text-blue-400" />;
    }
    return null;
  };

  const getResultTextColor = () => {
    if (!result) return 'text-muted-foreground';
    switch (result.type) {
      case 'success':
        return 'text-green-400';
      case 'error':
        return 'text-red-400';
      case 'info':
        return 'text-blue-400';
      default:
        return 'text-muted-foreground';
    }
  };

  return (
    <Card className="w-full max-w-lg animate-fade-in border-border/30 bg-card/60 backdrop-blur-lg shadow-2xl shadow-black/50">
      <CardHeader>
        <CardTitle className="text-2xl font-bold tracking-tighter">Decentralized DNS Resolver</CardTitle>
        <CardDescription>Manage your decentralized domains on-chain.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="domain-name">Domain Name</Label>
          <Input 
            id="domain-name" 
            placeholder="e.g., yourname.dapp" 
            value={domainName}
            onChange={(e) => setDomainName(e.target.value)}
            className="bg-input/50 focus:ring-2 focus:ring-accent"
            disabled={isLoading || isUserLoading}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="ip-address">IP Address / Content Hash</Label>
          <Input 
            id="ip-address" 
            placeholder="e.g., 192.168.1.1" 
            value={ipAddress}
            onChange={(e) => setIpAddress(e.target.value)}
            className="bg-input/50 focus:ring-2 focus:ring-accent"
            disabled={isLoading || isUserLoading}
          />
        </div>
      </CardContent>
      <CardFooter className="flex flex-col gap-4">
        <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3">
          <Button onClick={() => handleAction('register')} className="transition-all hover:shadow-lg hover:shadow-primary/50" disabled={isLoading || isUserLoading}>
            <PlusCircle />
            Register
          </Button>
          <Button onClick={() => handleAction('update')} variant="secondary" className="transition-all hover:shadow-lg hover:shadow-accent/50" disabled={isLoading || isUserLoading}>
            <RefreshCw />
            Update
          </Button>
          <Button onClick={() => handleAction('resolve')} variant="outline" className="transition-all hover:shadow-lg hover:shadow-white/20" disabled={isLoading || isUserLoading}>
            <ArrowRightCircle />
            Resolve
          </Button>
        </div>
        <div className="h-14 w-full rounded-md border border-border/30 bg-black/30 p-4 flex items-center justify-center text-sm font-mono">
          {isLoading || isUserLoading ? (
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          ) : result ? (
            <div className="flex items-center gap-2 animate-fade-in">
              <ResultIcon />
              <span className={getResultTextColor()}>{result.message}</span>
            </div>
          ) : (
            <span className="text-muted-foreground">Result will be displayed here...</span>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}
