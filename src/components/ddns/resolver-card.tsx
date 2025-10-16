"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { ArrowRightCircle, CheckCircle, Loader2, PlusCircle, RefreshCw, Search } from 'lucide-react';

type ResultState = {
  type: 'success' | 'info';
  message: string;
} | null;

export function ResolverCard() {
  const [domainName, setDomainName] = useState('');
  const [ipAddress, setIpAddress] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ResultState>(null);

  const handleAction = (action: 'register' | 'update' | 'resolve') => {
    setIsLoading(true);
    setResult(null);

    setTimeout(() => {
      switch (action) {
        case 'register':
          setResult({ type: 'success', message: 'Domain registered successfully.' });
          break;
        case 'update':
          setResult({ type: 'success', message: 'Domain updated successfully.' });
          break;
        case 'resolve':
          setResult({
            type: 'info',
            message: `Resolved: ${domainName || 'example.dapp'} → ${ipAddress || '192.168.1.1'}`,
          });
          break;
      }
      setIsLoading(false);
    }, 1000);
  };

  const ResultIcon = () => {
    if (!result) return null;
    if (result.type === 'success') {
      return <CheckCircle className="h-5 w-5 text-green-400" />;
    }
    if (result.type === 'info') {
      return <Search className="h-5 w-5 text-blue-400" />;
    }
    return null;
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
          />
        </div>
      </CardContent>
      <CardFooter className="flex flex-col gap-4">
        <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3">
          <Button onClick={() => handleAction('register')} className="transition-all hover:shadow-lg hover:shadow-primary/50">
            <PlusCircle />
            Register
          </Button>
          <Button onClick={() => handleAction('update')} variant="secondary" className="transition-all hover:shadow-lg hover:shadow-accent/50">
            <RefreshCw />
            Update
          </Button>
          <Button onClick={() => handleAction('resolve')} variant="outline" className="transition-all hover:shadow-lg hover:shadow-white/20">
            <ArrowRightCircle />
            Resolve
          </Button>
        </div>
        <div className="h-14 w-full rounded-md border border-border/30 bg-black/30 p-4 flex items-center justify-center text-sm font-mono">
          {isLoading ? (
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          ) : result ? (
            <div className="flex items-center gap-2 animate-fade-in">
              <ResultIcon />
              <span className={result.type === 'success' ? 'text-green-400' : 'text-blue-400'}>{result.message}</span>
            </div>
          ) : (
            <span className="text-muted-foreground">Result will be displayed here...</span>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}
