
import {
    Badge,
    Box,
    Button,
    CloseButton,
    Dialog,
    Grid,
    HStack,
    Portal,
    Stack,
    Text,
} from '@chakra-ui/react'

export interface RiskDetails {
    id: string
    risk_title: string
    description: string
    category: string
    asset_name?: string | null
    threat_description?: string | null
    vulnerability_description?: string | null
    likelihood: number
    impact: number
    risk_score: number
    risk_level: string
    treatment: string
    mitigation_plan: string
    status: string
    created_at: string
}

interface RiskDetailsDialogProps {
    open: boolean
    risk: RiskDetails | null
    onClose: () => void
}

function getRiskColor(level: string) {
    switch (level.toLowerCase()) {
        case 'critical':
            return 'red'
        case 'high':
            return 'orange'
        case 'medium':
            return 'yellow'
        default:
            return 'green'
    }
}

function DetailItem({
    label,
    children,
}: {
    label: string
    children: React.ReactNode
}) {
    return (
        <Stack gap='1'>
            <Text fontSize='xs' color='fg.muted' fontWeight='600'>
                {label}
            </Text>
            <Text fontSize='sm' whiteSpace='pre-wrap'>
                {children || 'Not provided'}
            </Text>
        </Stack>
    )
}

export default function RiskDetailsDialog({
    open,
    risk,
    onClose,
}: RiskDetailsDialogProps) {
    if (!risk) return null

    return (
        <Dialog.Root
            open={open}
            onOpenChange={(details) => {
                if (!details.open) onClose()
            }}
            placement='center'
            scrollBehavior='inside'
        >
            <Portal>
                <Dialog.Backdrop />

                <Dialog.Positioner px='1rem' py='1rem'>
                    <Dialog.Content
                        maxW='42rem'
                        maxH='calc(100dvh - 2rem)'
                        h='auto'
                        display='flex'
                        flexDirection='column'
                        overflow='hidden'
                        borderRadius='md'
                    >
                        <Dialog.Header>
                            <Stack gap='1'>
                                <Dialog.Title fontSize='lg'>
                                    Risk Details
                                </Dialog.Title>
                                <Text color='fg.muted' fontSize='xs'>
                                    Complete information about this identified risk.
                                </Text>
                            </Stack>
                        </Dialog.Header>

                        <Dialog.Body
                            flex='1'
                            minH='0'
                            overflowY='auto'
                            overscrollBehavior='contain'
                        >
                            <Stack gap='5'>
                                <Box>
                                    <Text fontSize='xs' color='fg.muted'>
                                        Risk Title
                                    </Text>
                                    <Text fontWeight='700' fontSize='lg'>
                                        {risk.risk_title}
                                    </Text>
                                </Box>

                                <Grid
                                    templateColumns={{
                                        base: '1fr',
                                        sm: 'repeat(2, 1fr)',
                                    }}
                                    gap='4'
                                >
                                    <DetailItem label='Category'>
                                        {risk.category}
                                    </DetailItem>

                                    <DetailItem label='Status'>
                                        {risk.status}
                                    </DetailItem>

                                    <DetailItem label='Asset Name'>
                                        {risk.asset_name}
                                    </DetailItem>

                                    <DetailItem label='Likelihood'>
                                        {risk.likelihood} / 5
                                    </DetailItem>

                                    <DetailItem label='Impact'>
                                        {risk.impact} / 5
                                    </DetailItem>

                                    <DetailItem label='Risk Treatment'>
                                        {risk.treatment}
                                    </DetailItem>

                                    <Stack gap='1'>
                                        <Text
                                            fontSize='xs'
                                            color='fg.muted'
                                            fontWeight='600'
                                        >
                                            Risk Classification
                                        </Text>
                                        <HStack>
                                            <Badge
                                                colorPalette={getRiskColor(
                                                    risk.risk_level
                                                )}
                                            >
                                                {risk.risk_level}
                                            </Badge>
                                        </HStack>
                                    </Stack>
                                </Grid>

                                <Box
                                    borderWidth='1px'
                                    borderRadius='md'
                                    padding='3'
                                    bg='bg.subtle'
                                >
                                    <Text fontSize='xs' color='fg.muted'>
                                        Calculated Risk Score
                                    </Text>
                                    <Text fontSize='2xl' fontWeight='700'>
                                        {risk.risk_score} / 25
                                    </Text>
                                </Box>

                                <DetailItem label='Threat Description'>
                                    {risk.threat_description}
                                </DetailItem>

                                <DetailItem label='Vulnerability Description'>
                                    {risk.vulnerability_description}
                                </DetailItem>

                                <DetailItem label='Risk Description'>
                                    {risk.description}
                                </DetailItem>

                                <DetailItem label='Mitigation / Treatment Plan'>
                                    {risk.mitigation_plan}
                                </DetailItem>

                                <DetailItem label='Date Identified'>
                                    {new Date(
                                        risk.created_at
                                    ).toLocaleString()}
                                </DetailItem>

                                <Text fontSize='xs' color='fg.muted'>
                                    Risk Reference: {risk.id}
                                </Text>
                            </Stack>
                        </Dialog.Body>

                        <Dialog.Footer>
                            <Button onClick={onClose} size='sm'>
                                Close
                            </Button>
                        </Dialog.Footer>

                        <Dialog.CloseTrigger asChild>
                            <CloseButton size='sm' />
                        </Dialog.CloseTrigger>
                    </Dialog.Content>
                </Dialog.Positioner>
            </Portal>
        </Dialog.Root>
    )
}
