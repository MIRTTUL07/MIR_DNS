'use client';

import { useAccount } from 'wagmi';
import { collection, query, where } from 'firebase/firestore';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '../ui/skeleton';
import { Badge } from '../ui/badge';
import { useWatchContractEvent } from 'wagmi'
import { decentralizedDnsAbi } from '@/lib/abi';
import { DNS_CONTRACT_ADDRESS } from '@/lib/config';
import { useState } from 'react';

interface DomainRecord {
  id: string;
  domainName: string;
  ipAddress: string;
  ownerWallet: string;
  registrationDate: string;
}

export function MyDomains() {
  const { address: connectedWallet, isConnected } = useAccount();
  const firestore = useFirestore();

  const domainCollection = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'domainRecords');
  }, [firestore]);

  const userDomainsQuery = useMemoFirebase(() => {
    if (!domainCollection || !connectedWallet) return null;
    return query(domainCollection, where('ownerWallet', '==', connectedWallet));
  }, [domainCollection, connectedWallet]);

  const { data: domains, isLoading, error } = useCollection<DomainRecord>(userDomainsQuery);

  // This is a bit of a hack to force a re-render when a new domain is registered.
  // A better solution would involve a more robust state management library.
  const [_, setRender] = useState({});
  
  useWatchContractEvent({
    address: DNS_CONTRACT_ADDRESS,
    abi: decentralizedDnsAbi,
    eventName: 'DomainRegistered',
    onLogs(logs) {
      console.log('New logs!', logs)
      setRender({})
    },
  })


  if (!isConnected) {
    return null;
  }
  
  return (
    <Card className="w-full max-w-lg animate-fade-in border-border/30 bg-card/60 backdrop-blur-lg shadow-2xl shadow-black/50">
      <CardHeader>
        <CardTitle>My Domains</CardTitle>
        <CardDescription>A list of domains you own.</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-72">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Domain</TableHead>
                <TableHead>IP Address</TableHead>
                <TableHead>Owner</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && (
                <>
                  <TableRow>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-40" /></TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                     <TableCell><Skeleton className="h-5 w-40" /></TableCell>
                  </TableRow>
                </>
              )}
              {!isLoading && domains && domains.length > 0 && domains.map((domain) => (
                <TableRow key={domain.id}>
                  <TableCell className="font-medium">{domain.domainName}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{domain.ipAddress}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="truncate max-w-xs">{domain.ownerWallet}</Badge>
                  </TableCell>
                </TableRow>
              ))}
               {!isLoading && (!domains || domains.length === 0) && (
                <TableRow>
                    <TableCell colSpan={3} className="text-center text-muted-foreground">
                        You don't own any domains yet.
                    </TableCell>
                </TableRow>
               )}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
