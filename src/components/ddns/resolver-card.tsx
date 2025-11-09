"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { ArrowRightCircle, CheckCircle, Loader2, PlusCircle, RefreshCw, Search, ShieldQuestion, XCircle } from 'lucide-react';
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { useAuth, useFirestore, useUser } from '@/firebase';
import { initiateAnonymousSignIn } from '@/firebase/non-blocking-login';
import { addDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection, query, where, getDocs, doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { decentralizedDnsAbi } from '@/lib/abi';
import { DNS_CONTRACT_ADDRESS } from '@/lib/config';
import { parseEther } from 'viem';

type ResultState = {
  type: 'success' | 'info' | 'error';
  message: string;
} | null;

export function ResolverCard() {
  const [domainName, setDomainName] = useState('');
  const [ipAddress, setIpAddress] = useState('');
  const [actionLoading, setActionLoading] = useState<'register' | 'update' | 'resolve' | 'getOwner' | null>(null);
  const [result, setResult] = useState<ResultState>(null);

  const { address: connectedWallet, isConnected } = useAccount();
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const { data: hash, writeContract, isPending, error: contractError } = useWriteContract();

  const { data: resolvedIp, refetch: resolveDomain, isFetching: isResolving } = useReadContract({
    abi: decentralizedDnsAbi,
    address: DNS_CONTRACT_ADDRESS,
    functionName: 'resolveDomain',
    args: [domainName],
    query: {
      enabled: false, // Only run when we call refetch
    },
  });

  const { data: resolvedOwner, refetch: getOwner, isFetching: isFetchingOwner } = useReadContract({
    abi: decentralizedDnsAbi,
    address: DNS_CONTRACT_ADDRESS,
    functionName: 'getOwner',
    args: [domainName],
    query: {
      enabled: false,
    },
  });

  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({
      hash,
    });

  useEffect(() => {
    if (!isUserLoading && !user) {
      initiateAnonymousSignIn(auth);
    }
  }, [isUserLoading, user, auth]);

  useEffect(() => {
    if (isResolving) {
      setActionLoading('resolve');
      setResult(null);
    } else if (isFetchingOwner) {
      setActionLoading('getOwner');
      setResult(null);
    } else {
      setActionLoading(null);
    }
  }, [isResolving, isFetchingOwner]);

  useEffect(() => {
    if (isPending) {
        setResult(null);
    }
  }, [isPending]);
  
  useEffect(() => {
    if (isConfirmed) {
      setResult({ type: 'success', message: `${actionLoading === 'register' ? 'Registration' : 'Update'} successful!` });
      // Also write to firestore for caching/display
      const domainCollection = collection(firestore, 'domainRecords');
       const newRecord = {
          domainName,
          ipAddress,
          ownerWallet: connectedWallet,
          registrationDate: new Date().toISOString(),
        };
      if (actionLoading === 'register') {
         addDocumentNonBlocking(domainCollection, newRecord);
      } else if (actionLoading === 'update') {
        getDocs(query(domainCollection, where("domainName", "==", domainName))).then(snapshot => {
          if (!snapshot.empty) {
            const docRef = doc(firestore, 'domainRecords', snapshot.docs[0].id);
            updateDocumentNonBlocking(docRef, { ipAddress });
          }
        });
      }
      setActionLoading(null);
    }
  }, [isConfirmed, firestore, domainName, ipAddress, connectedWallet, actionLoading]);
  
  useEffect(() => {
     if (contractError) {
       const message = contractError.message.includes('Domain already registered') 
         ? 'Domain already registered.'
         : contractError.message.includes('Not the domain owner')
         ? 'Unauthorized: You are not the owner.'
         : contractError.message.includes('User rejected the request')
         ? 'Transaction rejected.'
         : 'Contract error occurred.';
       
       setResult({ type: 'error', message });
       setActionLoading(null);
     }
  }, [contractError]);


  const handleAction = async (action: 'register' | 'update' | 'resolve' | 'getOwner') => {
    if (!isConnected || !connectedWallet) {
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
    
    setActionLoading(action);
    setResult(null);

    switch(action) {
      case 'register':
        if (!ipAddress) {
          setResult({ type: 'error', message: 'IP address is required for registration.' });
          setActionLoading(null);
          return;
        }
        writeContract({
            abi: decentralizedDnsAbi,
            address: DNS_CONTRACT_ADDRESS,
            functionName: 'registerDomain',
            args: [domainName, ipAddress],
            value: parseEther('0.001'),
        });
        break;
      case 'update':
        if (!ipAddress) {
          setResult({ type: 'error', message: 'IP address is required for update.' });
          setActionLoading(null);
          return;
        }
        writeContract({
            abi: decentralizedDnsAbi,
            address: DNS_CONTRACT_ADDRESS,
            functionName: 'updateDomain',
            args: [domainName, ipAddress],
            value: parseEther('0.0005'),
        });
        break;
      case 'resolve':
        const {data: ip} = await resolveDomain();
        if (ip && ip !== '0.0.0.0' && ip !== '') {
            setResult({
              type: 'info',
              message: `Resolved: ${domainName} → ${ip}`,
            });
          } else {
            setResult({ type: 'error', message: 'Domain not found or not set.' });
          }
        break;
      case 'getOwner':
        const {data: owner} = await getOwner();
        if (owner && owner !== '0x0000000000000000000000000000000000000000') {
            setResult({
              type: 'info',
              message: `Owner: ${owner}`,
            });
          } else {
            setResult({ type: 'error', message: 'Domain not registered.' });
          }
        break;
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

  const isLoading = isPending || isConfirming || actionLoading === 'resolve' || actionLoading === 'getOwner';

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
        <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4">
          <Button onClick={() => handleAction('register')} className="transition-all hover:shadow-lg hover:shadow-primary/50" disabled={isLoading || isUserLoading || actionLoading === 'update' || actionLoading === 'resolve' || actionLoading === 'getOwner'}>
            {actionLoading === 'register' && isLoading ? <Loader2 className="animate-spin" /> : <PlusCircle />}
            Register
          </Button>
          <Button onClick={() => handleAction('update')} variant="secondary" className="transition-all hover:shadow-lg hover:shadow-accent/50" disabled={isLoading || isUserLoading || actionLoading === 'register' || actionLoading === 'resolve' || actionLoading === 'getOwner'}>
             {actionLoading === 'update' && isLoading ? <Loader2 className="animate-spin" /> : <RefreshCw />}
            Update
          </Button>
          <Button onClick={() => handleAction('resolve')} variant="outline" className="transition-all hover:shadow-lg hover:shadow-white/20" disabled={isLoading || isUserLoading || actionLoading === 'register' || actionLoading === 'update' || actionLoading === 'getOwner'}>
            {actionLoading === 'resolve' && isLoading ? <Loader2 className="animate-spin" /> : <ArrowRightCircle />}
            Resolve
          </Button>
          <Button onClick={() => handleAction('getOwner')} variant="outline" className="transition-all hover:shadow-lg hover:shadow-white/20" disabled={isLoading || isUserLoading || actionLoading === 'register' || actionLoading === 'update' || actionLoading === 'resolve'}>
            {actionLoading === 'getOwner' && isLoading ? <Loader2 className="animate-spin" /> : <ShieldQuestion />}
            Get Owner
          </Button>
        </div>
        <div className="h-14 w-full rounded-md border border-border/30 bg-black/30 p-4 flex items-center justify-center text-sm font-mono">
          {isLoading ? (
            <div className="flex items-center gap-2 animate-fade-in">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
                <span>{isConfirming ? 'Confirming transaction...' : 'Waiting for wallet...'}</span>
            </div>
          ) : result ? (
            <div className="flex items-center gap-2 animate-fade-in">
              <ResultIcon />
              <span className={`truncate ${getResultTextColor()}`}>{result.message}</span>
            </div>
          ) : (
            <span className="text-muted-foreground">Result will be displayed here...</span>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}
