import { filterCustomers } from './filterShops';
import { ShopVirgeCustomer, ShopVirgeMsp } from './types';

export type CustomerTreeMsp = {
    msp: ShopVirgeMsp;
    customers: ShopVirgeCustomer[];
};

/** MSPs with the customers that fall under them, then the customers without an MSP. */
export type CustomerTree = {
    msps: CustomerTreeMsp[];
    directCustomers: ShopVirgeCustomer[];
};

export const customersOfMsp = (
    customers: ShopVirgeCustomer[],
    mspId: string,
): ShopVirgeCustomer[] => customers.filter((c) => c.mspId === mspId);

export const customerIdsOfMsp = (
    customers: ShopVirgeCustomer[],
    mspId: string,
): string[] => customersOfMsp(customers, mspId).map((c) => c.customerBlockId);

const mspMatchesQuery = (msp: ShopVirgeMsp, needle: string): boolean =>
    [msp.companyName, msp.billingContactName, msp.billingContactEmail].some(
        (value) => value.toLowerCase().includes(needle),
    );

/**
 * Builds the tree for the customer panel, narrowed by the search text.
 * - An MSP that matches the search keeps all its customers.
 * - Otherwise an MSP stays only when some of its customers match, with just those customers.
 * - A customer whose MSP is unknown is treated as a direct customer.
 */
export const buildCustomerTree = (
    msps: ShopVirgeMsp[],
    customers: ShopVirgeCustomer[],
    query = '',
): CustomerTree => {
    const needle = query.trim().toLowerCase();
    const knownMspIds = new Set(msps.map((msp) => msp.mspId));

    const treeMsps = msps.flatMap((msp): CustomerTreeMsp[] => {
        const own = customersOfMsp(customers, msp.mspId);
        if (!needle || mspMatchesQuery(msp, needle)) {
            return [{ msp, customers: own }];
        }
        const matching = filterCustomers(own, query);
        return matching.length > 0 ? [{ msp, customers: matching }] : [];
    });

    const direct = customers.filter(
        (customer) => !customer.mspId || !knownMspIds.has(customer.mspId),
    );

    return {
        msps: treeMsps,
        directCustomers: filterCustomers(direct, query),
    };
};

export const isTreeEmpty = (tree: CustomerTree): boolean =>
    tree.msps.length === 0 && tree.directCustomers.length === 0;
