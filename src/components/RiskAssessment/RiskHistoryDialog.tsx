
import { useEffect, useState } from 'react'
import {
    Badge,
    Box,
    Button,
    CloseButton,
    Dialog,
    Portal,
    Spinner,
    Stack,
    Table,
    Text,
} from '@chakra-ui/react'

import { supabase } from '@/lib/supabase'

interface RiskHistoryRecord {
    id: string
    risk_id: string
    likelihood: number
    impact: number
    risk_score: number
    risk_level: string
    treatment: string
    mitigation_plan: string
    assessment_notes: string | null
    assessed_by: string | null
    created_at: string
}

interface RiskHistoryDialogProps {
    open: boolean
    riskId: string
    riskTitle: string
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

export default function RiskHistoryDialog({
    open,
    riskId,
    riskTitle,
    onClose,
}: RiskHistoryDialogProps) {
    const [records, setRecords] = useState<RiskHistoryRecord[]>([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        if (!open || !riskId) return

        let active = true

        const loadHistory = async () => {
            setLoading(true)
            setError('')
            setRecords([])

            try {
                const { data, error: queryError } = await supabase
                    .from('ems-risk-assessments')
                    .select(
                        'id, risk_id, likelihood, impact, risk_score, risk_level, treatment, mitigation_plan, assessment_notes, assessed_by, created_at'
                    )
                    .eq('risk_id', riskId)
                    .order('created_at', { ascending: true })

                if (queryError) throw queryError

                if (active) {
                    setRecords((data ?? []) as RiskHistoryRecord[])
                }
            } catch (err) {
                console.error('Risk history loading error:', err)

                if (active) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : 'Unable to load risk assessment history.'
                    )
                }
            } finally {
                if (active) setLoading(false)
            }
        }

        void loadHistory()

        return () => {
            active = false
        }
    }, [open, riskId])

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
                        maxW='52rem'
                        maxH='calc(100dvh - 2rem)'
                        display='flex'
                        flexDirection='column'
                        overflow='hidden'
                    >
                        <Dialog.Header>
                            <Stack gap='1'>
                                <Dialog.Title fontSize='lg'>
                                    Risk Assessment History
                                </Dialog.Title>
                                <Text fontSize='sm' color='fg.muted'>
                                    Previous assessments for this risk.
                                </Text>
                                <Text fontWeight='600' fontSize='sm'>
                                    {riskTitle}
                                </Text>
                            </Stack>
                        </Dialog.Header>

                        <Dialog.Body
                            flex='1'
                            minH='0'
                            overflowY='auto'
                        >
                            {loading ? (
                                <Stack
                                    align='center'
                                    justify='center'
                                    py='8'
                                >
                                    <Spinner size='lg' />
                                    <Text color='fg.muted' fontSize='sm'>
                                        Loading assessment history...
                                    </Text>
                                </Stack>
                            ) : error ? (
                                <Text color='red.500' fontSize='sm'>
                                    {error}
                                </Text>
                            ) : records.length === 0 ? (
                                <Stack align='center' py='8'>
                                    <Text fontWeight='600'>
                                        No assessment history found.
                                    </Text>
                                    <Text color='fg.muted' fontSize='sm'>
                                        Reassessments will appear here when saved.
                                    </Text>
                                </Stack>
                            ) : (
                                <Stack gap='4'>
                                    <Text fontSize='sm' color='fg.muted'>
                                        {records.length} assessment record(s), oldest first.
                                    </Text>

                                    {records.map((record, index) => (
                                        <Box
                                            key={record.id}
                                            borderWidth='1px'
                                            borderRadius='md'
                                            p='4'
                                        >
                                            <Stack gap='3'>
                                                <Stack
                                                    direction={{
                                                        base: 'column',
                                                        sm: 'row',
                                                    }}
                                                    justify='space-between'
                                                    align={{
                                                        base: 'start',
                                                        sm: 'center',
                                                    }}
                                                >
                                                    <Text fontWeight='700'>
                                                        Assessment #{index + 1}
                                                    </Text>

                                                    <Badge
                                                        colorPalette={getRiskColor(
                                                            record.risk_level
                                                        )}
                                                    >
                                                        {record.risk_level}
                                                    </Badge>
                                                </Stack>

                                                <Table.Root size='sm'>
                                                    <Table.Body>
                                                        <Table.Row>
                                                            <Table.Cell>
                                                                Likelihood
                                                            </Table.Cell>
                                                            <Table.Cell fontWeight='600'>
                                                                {record.likelihood} / 5
                                                            </Table.Cell>
                                                        </Table.Row>

                                                        <Table.Row>
                                                            <Table.Cell>
                                                                Impact
                                                            </Table.Cell>
                                                            <Table.Cell fontWeight='600'>
                                                                {record.impact} / 5
                                                            </Table.Cell>
                                                        </Table.Row>

                                                        <Table.Row>
                                                            <Table.Cell>
                                                                Risk Score
                                                            </Table.Cell>
                                                            <Table.Cell fontWeight='700'>
                                                                {record.risk_score} / 25
                                                            </Table.Cell>
                                                        </Table.Row>

                                                        <Table.Row>
                                                            <Table.Cell>
                                                                Treatment
                                                            </Table.Cell>
                                                            <Table.Cell>
                                                                {record.treatment}
                                                            </Table.Cell>
                                                        </Table.Row>
                                                    </Table.Body>
                                                </Table.Root>

                                                <Stack gap='1'>
                                                    <Text
                                                        fontSize='xs'
                                                        color='fg.muted'
                                                        fontWeight='600'
                                                    >
                                                        Mitigation / Treatment Plan
                                                    </Text>
                                                    <Text
                                                        fontSize='sm'
                                                        whiteSpace='pre-wrap'
                                                    >
                                                        {record.mitigation_plan}
                                                    </Text>
                                                </Stack>

                                                <Stack gap='1'>
                                                    <Text
                                                        fontSize='xs'
                                                        color='fg.muted'
                                                        fontWeight='600'
                                                    >
                                                        Assessment Notes
                                                    </Text>
                                                    <Text
                                                        fontSize='sm'
                                                        whiteSpace='pre-wrap'
                                                    >
                                                        {record.assessment_notes ||
                                                            'No assessment notes provided.'}
                                                    </Text>
                                                </Stack>

                                                <Stack gap='1'>
                                                    <Text
                                                        fontSize='xs'
                                                        color='fg.muted'
                                                        fontWeight='600'
                                                    >
                                                        Assessed By
                                                    </Text>
                                                    <Text fontSize='xs'>
                                                        {record.assessed_by ||
                                                            'Not recorded'}
                                                    </Text>
                                                </Stack>

                                                <Text
                                                    fontSize='xs'
                                                    color='fg.muted'
                                                >
                                                    Assessment Date:{' '}
                                                    {new Date(
                                                        record.created_at
                                                    ).toLocaleString()}
                                                </Text>
                                            </Stack>
                                        </Box>
                                    ))}
                                </Stack>
                            )}
                        </Dialog.Body>

                        <Dialog.Footer>
                            <Button size='sm' onClick={onClose}>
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
