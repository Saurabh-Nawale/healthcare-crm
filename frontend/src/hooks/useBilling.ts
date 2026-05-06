import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { billingService } from '../services/billingService';

export const useBills = () => {
  return useQuery({
    queryKey: ['bills'],
    queryFn: () => billingService.getBills(),
  });
};

export const usePayBill = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, amount }: { id: string; amount: number }) => billingService.payBill(id, amount),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bills'] });
    },
  });
};
