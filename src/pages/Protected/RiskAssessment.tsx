
import { useCallback, useEffect, useState } from 'react'
import {
    Box,
    Button,
    CloseButton,
    Dialog,
    Heading,
    HStack,
    Input,
    Portal,
    SimpleGrid,
    Spinner,
    Stack,
    Table,
    Text,
} from '@chakra-ui/react'

import {
    LuEye,
    LuHistory,
    LuPencil,
    LuPlus,
    LuRefreshCw,
    LuTrash2,
} from 'react-icons/lu'

import { supabase } from '@/lib/supabase'
import RiskFormDialog from '@/components/RiskAssessment/RiskFormDialog'
import RiskDetailsDialog from '@/components/RiskAssessment/RiskDetailsDialog'
import RiskHistoryDialog from '@/components/RiskAssessment/RiskHistoryDialog'
import type { RiskDetails } from '@/components/RiskAssessment/RiskDetailsDialog'
import RiskMatrix from '@/components/RiskAssessment/RiskMatrix'

interface Risk extends RiskDetails { }

interface RiskFormValues {
    risk_title: string
    description: string
    category: string
    asset_name: string
    threat_description: string
    vulnerability_description: string
    likelihood: number
    impact: number
    treatment: string
    mitigation_plan: string
}

interface RiskCounts {
    total: number
    low: number
    medium: number
    high: number
    critical: number
}

const EMPTY_COUNTS: RiskCounts = {
    total: 0,
    low: 0,
    medium: 0,
    high: 0,
    critical: 0,
}

const RISK_LEVELS = [
    { label: 'Low Risks', key: 'low', color: 'green' },
    { label: 'Medium Risks', key: 'medium', color: 'yellow' },
    { label: 'High Risks', key: 'high', color: 'orange' },
    { label: 'Critical Risks', key: 'critical', color: 'red' },
] as const

export default function RiskAssessment() {
    const [risks, setRisks] = useState<Risk[]>([])
    const [counts, setCounts] = useState<RiskCounts>(EMPTY_COUNTS)

    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [deleting, setDeleting] = useState(false)

    const [error, setError] = useState('')
    const [deleteError, setDeleteError] = useState('')

    const [dialogOpen, setDialogOpen] = useState(false)

    const [selectedRisk, setSelectedRisk] = useState<Risk | null>(null)
    const [historyRisk, setHistoryRisk] = useState<Risk | null>(null)
    const [editingRisk, setEditingRisk] = useState<Risk | null>(null)
    const [deletingRisk, setDeletingRisk] = useState<Risk | null>(null)

    // Search and filter states
    const [searchTerm, setSearchTerm] = useState('')
    const [categoryFilter, setCategoryFilter] = useState('All')
    const [levelFilter, setLevelFilter] = useState('All')
    const [statusFilter, setStatusFilter] = useState('All')

    // Load risk records
    const loadRisks = useCallback(async () => {
        setLoading(true)
        setError('')

        try {
            const { data, error: queryError } = await supabase
                .from('ems-risks')
                .select(
                    'id, risk_title, description, category, asset_name, threat_description, vulnerability_description, likelihood, impact, risk_score, risk_level, treatment, mitigation_plan, status, created_at'
                )
                .order('created_at', { ascending: false })

            if (queryError) throw queryError

            const records = (data ?? []) as Risk[]

            const newCounts: RiskCounts = {
                total: records.length,
                low: 0,
                medium: 0,
                high: 0,
                critical: 0,
            }

            records.forEach((risk) => {
                const level = risk.risk_level.toLowerCase()

                if (level === 'low') newCounts.low++
                if (level === 'medium') newCounts.medium++
                if (level === 'high') newCounts.high++
                if (level === 'critical') newCounts.critical++
            })

            setRisks(records)
            setCounts(newCounts)
        } catch (err) {
            console.error('Risk assessment loading error:', err)

            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to load risk records.'
            )
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        void loadRisks()
    }, [loadRisks])

    // Add or update risk

    const handleSaveRisk = async (values: RiskFormValues) => {
        if (saving) return

        setSaving(true)

        try {
            if (editingRisk) {
                // Update the risk and record its assessment history
                // in one database transaction.
                const { error: updateError } = await supabase.rpc(
                    'save_ems_risk_with_history',
                    {
                        p_risk_id: editingRisk.id,
                        p_risk_title: values.risk_title,
                        p_description: values.description,
                        p_category: values.category,
                        p_asset_name: values.asset_name,
                        p_threat_description: values.threat_description,
                        p_vulnerability_description:
                            values.vulnerability_description,
                        p_likelihood: values.likelihood,
                        p_impact: values.impact,
                        p_treatment: values.treatment,
                        p_mitigation_plan: values.mitigation_plan,
                        p_assessment_notes: null,
                    }
                )

                if (updateError) throw updateError
            } else {
                // Keep the existing Add Risk behavior.
                const riskData = {
                    risk_title: values.risk_title,
                    description: values.description,
                    category: values.category,
                    asset_name: values.asset_name,
                    threat_description: values.threat_description,
                    vulnerability_description:
                        values.vulnerability_description,
                    likelihood: values.likelihood,
                    impact: values.impact,
                    treatment: values.treatment,
                    mitigation_plan: values.mitigation_plan,
                }

                const { error: insertError } = await supabase
                    .from('ems-risks')
                    .insert(riskData)

                if (insertError) throw insertError
            }

            await loadRisks()
        } finally {
            setSaving(false)
        }
    }


    // Delete selected risk
    const handleDeleteRisk = async () => {
        if (!deletingRisk || deleting) return

        setDeleting(true)
        setDeleteError('')

        try {
            const { data, error: deleteQueryError } = await supabase
                .from('ems-risks')
                .delete()
                .eq('id', deletingRisk.id)
                .select('id')
                .maybeSingle()

            if (deleteQueryError) throw deleteQueryError

            if (!data) {
                throw new Error(
                    'The risk was not deleted. It may no longer exist or you may not have permission to delete it.'
                )
            }

            setDeletingRisk(null)
            await loadRisks()
        } catch (err) {
            console.error('Risk deletion error:', err)

            setDeleteError(
                err instanceof Error
                    ? err.message
                    : 'Unable to delete this risk. Please try again.'
            )
        } finally {
            setDeleting(false)
        }
    }

    // Generate available filter options
    const categories = [
        ...new Set(risks.map((risk) => risk.category).filter(Boolean)),
    ].sort()

    const statuses = [
        ...new Set(risks.map((risk) => risk.status).filter(Boolean)),
    ].sort()

    // Filter risk records
    const filteredRisks = risks.filter((risk) => {
        const matchesSearch = risk.risk_title
            .toLowerCase()
            .includes(searchTerm.trim().toLowerCase())

        const matchesCategory =
            categoryFilter === 'All' || risk.category === categoryFilter

        const matchesLevel =
            levelFilter === 'All' ||
            risk.risk_level.toLowerCase() === levelFilter.toLowerCase()

        const matchesStatus =
            statusFilter === 'All' || risk.status === statusFilter

        return (
            matchesSearch &&
            matchesCategory &&
            matchesLevel &&
            matchesStatus
        )
    })

    // Clear all filters
    const clearFilters = () => {
        setSearchTerm('')
        setCategoryFilter('All')
        setLevelFilter('All')
        setStatusFilter('All')
    }

    return (
        <Stack w='100%' gap='1.5rem'>

            {/* Page Header */}
            <HStack
                justify='space-between'
                align='center'
                flexWrap='wrap'
                gap='0.75rem'
            >
                <Box>
                    <Heading
                        fontSize={{ base: '1.25rem', md: '1.5rem' }}
                        fontWeight='600'
                    >
                        Risk Assessment
                    </Heading>

                    <Text color='fg.muted' fontSize='sm' mt='1'>
                        Identify, evaluate and monitor system risks.
                    </Text>
                </Box>

                <HStack gap='2'>
                    <Button
                        size='sm'
                        onClick={() => {
                            setEditingRisk(null)
                            setDialogOpen(true)
                        }}
                        disabled={loading || saving || deleting}
                    >
                        <LuPlus /> Add Risk
                    </Button>

                    <Button
                        size='sm'
                        variant='outline'
                        onClick={() => void loadRisks()}
                        loading={loading}
                        disabled={loading || saving || deleting}
                    >
                        <LuRefreshCw /> Refresh
                    </Button>
                </HStack>
            </HStack>

            {/* Risk Overview */}
            <Box>
                <Heading fontSize='md' fontWeight='600' mb='1rem'>
                    Risk Overview
                </Heading>

                <SimpleGrid
                    columns={{ base: 1, sm: 2, lg: 5 }}
                    gap='1rem'
                >
                    <Box
                        borderWidth='1px'
                        borderRadius='md'
                        bg='bg.panel'
                        p='1.25rem'
                    >
                        <Text color='fg.muted' fontSize='sm'>
                            Total Risks
                        </Text>

                        <Text fontSize='2rem' fontWeight='700' mt='2'>
                            {counts.total}
                        </Text>

                        <Text color='fg.muted' fontSize='xs' mt='2'>
                            Identified risks
                        </Text>
                    </Box>

                    {RISK_LEVELS.map((level) => (
                        <Box
                            key={level.key}
                            borderWidth='1px'
                            borderRadius='md'
                            bg='bg.panel'
                            p='1.25rem'
                        >
                            <Text color='fg.muted' fontSize='sm'>
                                {level.label}
                            </Text>

                            <Text
                                fontSize='2rem'
                                fontWeight='700'
                                mt='2'
                                color={`${level.color}.500`}
                            >
                                {counts[level.key]}
                            </Text>

                            <Text color='fg.muted' fontSize='xs' mt='2'>
                                {level.label}
                            </Text>
                        </Box>
                    ))}
                </SimpleGrid>
            </Box>

            {/* Interactive Risk Matrix */}
            <Box
                borderWidth='1px'
                borderRadius='md'
                bg='bg.panel'
                p={{ base: '3', md: '5' }}
            >
                <RiskMatrix
                    risks={risks}
                    onViewRisk={(risk) => setSelectedRisk(risk)}
                />
            </Box>

            {/* Risk Records */}
            <Box>
                <Heading fontSize='md' fontWeight='600' mb='1rem'>
                    Risk Records
                </Heading>

                <Box
                    borderWidth='1px'
                    borderRadius='md'
                    bg='bg.panel'
                    overflow='hidden'
                >

                    {/* Search and Filters */}
                    <Stack p='4' gap='3' borderBottomWidth='1px'>
                        <Input
                            placeholder='Search risk title...'
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />

                        <SimpleGrid columns={{ base: 1, sm: 3 }} gap='3'>
                            <Box>
                                <Text fontSize='xs' color='fg.muted' mb='1'>
                                    Category
                                </Text>

                                <select
                                    value={categoryFilter}
                                    onChange={(e) =>
                                        setCategoryFilter(e.target.value)
                                    }
                                    style={{
                                        width: '100%',
                                        height: '40px',
                                        padding: '0 10px',
                                        border: '1px solid #CBD5E0',
                                        borderRadius: '6px',
                                        background: 'transparent',
                                    }}
                                >
                                    <option value='All'>All Categories</option>

                                    {categories.map((category) => (
                                        <option key={category} value={category}>
                                            {category}
                                        </option>
                                    ))}
                                </select>
                            </Box>

                            <Box>
                                <Text fontSize='xs' color='fg.muted' mb='1'>
                                    Risk Classification
                                </Text>

                                <select
                                    value={levelFilter}
                                    onChange={(e) =>
                                        setLevelFilter(e.target.value)
                                    }
                                    style={{
                                        width: '100%',
                                        height: '40px',
                                        padding: '0 10px',
                                        border: '1px solid #CBD5E0',
                                        borderRadius: '6px',
                                        background: 'transparent',
                                    }}
                                >
                                    <option value='All'>
                                        All Classifications
                                    </option>
                                    <option value='Low'>Low</option>
                                    <option value='Medium'>Medium</option>
                                    <option value='High'>High</option>
                                    <option value='Critical'>Critical</option>
                                </select>
                            </Box>

                            <Box>
                                <Text fontSize='xs' color='fg.muted' mb='1'>
                                    Status
                                </Text>

                                <select
                                    value={statusFilter}
                                    onChange={(e) =>
                                        setStatusFilter(e.target.value)
                                    }
                                    style={{
                                        width: '100%',
                                        height: '40px',
                                        padding: '0 10px',
                                        border: '1px solid #CBD5E0',
                                        borderRadius: '6px',
                                        background: 'transparent',
                                    }}
                                >
                                    <option value='All'>All Statuses</option>

                                    {statuses.map((status) => (
                                        <option key={status} value={status}>
                                            {status}
                                        </option>
                                    ))}
                                </select>
                            </Box>
                        </SimpleGrid>

                        <HStack justify='space-between' flexWrap='wrap'>
                            <Text fontSize='sm' color='fg.muted'>
                                Showing {filteredRisks.length} of {risks.length} records
                            </Text>

                            <Button
                                size='sm'
                                variant='outline'
                                onClick={clearFilters}
                            >
                                Clear Filters
                            </Button>
                        </HStack>
                    </Stack>

                    {/* Records Table */}
                    {loading ? (
                        <Stack align='center' justify='center' py='3rem'>
                            <Spinner size='lg' />

                            <Text color='fg.muted' fontSize='sm'>
                                Loading risk records...
                            </Text>
                        </Stack>
                    ) : error ? (
                        <Text color='red.500' p='4'>
                            {error}
                        </Text>
                    ) : filteredRisks.length === 0 ? (
                        <Stack align='center' py='3rem' gap='2'>
                            <Text fontWeight='600'>
                                No matching risk records found.
                            </Text>

                            <Text color='fg.muted' fontSize='sm'>
                                Try changing your search or filters.
                            </Text>
                        </Stack>
                    ) : (
                        <Table.ScrollArea>
                            <Table.Root size='sm'>
                                <Table.Header>
                                    <Table.Row>
                                        <Table.ColumnHeader>
                                            Risk Title
                                        </Table.ColumnHeader>

                                        <Table.ColumnHeader>
                                            Category
                                        </Table.ColumnHeader>

                                        <Table.ColumnHeader>
                                            Score
                                        </Table.ColumnHeader>

                                        <Table.ColumnHeader>
                                            Risk Level
                                        </Table.ColumnHeader>

                                        <Table.ColumnHeader>
                                            Treatment
                                        </Table.ColumnHeader>

                                        <Table.ColumnHeader>
                                            Status
                                        </Table.ColumnHeader>

                                        <Table.ColumnHeader textAlign='center'>
                                            Action
                                        </Table.ColumnHeader>
                                    </Table.Row>
                                </Table.Header>

                                <Table.Body>
                                    {filteredRisks.map((risk) => (
                                        <Table.Row key={risk.id}>
                                            <Table.Cell fontWeight='500'>
                                                {risk.risk_title}
                                            </Table.Cell>

                                            <Table.Cell>
                                                {risk.category}
                                            </Table.Cell>

                                            <Table.Cell fontWeight='600'>
                                                {risk.risk_score}
                                            </Table.Cell>

                                            <Table.Cell>
                                                <Text
                                                    fontWeight='600'
                                                    color={
                                                        risk.risk_level === 'Critical'
                                                            ? 'red.500'
                                                            : risk.risk_level === 'High'
                                                                ? 'orange.500'
                                                                : risk.risk_level === 'Medium'
                                                                    ? 'yellow.600'
                                                                    : 'green.500'
                                                    }
                                                >
                                                    {risk.risk_level}
                                                </Text>
                                            </Table.Cell>

                                            <Table.Cell>
                                                {risk.treatment}
                                            </Table.Cell>

                                            <Table.Cell>
                                                {risk.status}
                                            </Table.Cell>

                                            <Table.Cell textAlign='center'>
                                                <HStack justify='center' gap='2'>
                                                    <Button
                                                        size='xs'
                                                        variant='outline'
                                                        onClick={() =>
                                                            setSelectedRisk(risk)
                                                        }
                                                    >
                                                        <LuEye /> View

                                                    </Button>

                                                    <Button
                                                        size='xs'
                                                        variant='outline'
                                                        onClick={() => setHistoryRisk(risk)}
                                                    >
                                                        <LuHistory /> History
                                                    </Button>

                                                    <Button
                                                        size='xs'
                                                        variant='outline'
                                                        onClick={() => {
                                                            setEditingRisk(risk)
                                                            setDialogOpen(true)
                                                        }}
                                                        disabled={saving || deleting}
                                                    >
                                                        <LuPencil /> Edit
                                                    </Button>

                                                    <Button
                                                        size='xs'
                                                        colorPalette='red'
                                                        variant='outline'
                                                        onClick={() => {
                                                            setDeleteError('')
                                                            setDeletingRisk(risk)
                                                        }}
                                                        disabled={saving || deleting}
                                                    >
                                                        <LuTrash2 /> Delete
                                                    </Button>
                                                </HStack>
                                            </Table.Cell>
                                        </Table.Row>
                                    ))}
                                </Table.Body>
                            </Table.Root>
                        </Table.ScrollArea>
                    )}
                </Box>
            </Box>

            {/* Add and Edit Dialog */}
            {dialogOpen && (
                <RiskFormDialog
                    key={editingRisk?.id ?? 'new-risk'}
                    open={dialogOpen}
                    isEditing={!!editingRisk}
                    initialValues={
                        editingRisk
                            ? {
                                asset_name: editingRisk.asset_name ?? '',
                                threat_description: editingRisk.threat_description ?? '',
                                vulnerability_description:
                                    editingRisk.vulnerability_description ?? '',
                                risk_title: editingRisk.risk_title,
                                description: editingRisk.description,
                                category: editingRisk.category,
                                likelihood: editingRisk.likelihood,
                                impact: editingRisk.impact,
                                treatment: editingRisk.treatment,
                                mitigation_plan: editingRisk.mitigation_plan,
                            }
                            : undefined
                    }
                    onClose={() => {
                        setDialogOpen(false)
                        setEditingRisk(null)
                    }}
                    onSubmit={handleSaveRisk}
                />
            )}

            {/* View Details Dialog */}
            {selectedRisk && (
                <RiskDetailsDialog
                    open={!!selectedRisk}
                    risk={selectedRisk}
                    onClose={() => setSelectedRisk(null)}
                />
            )}
            {/* Risk Assessment History Dialog */}
            {historyRisk && (
                <RiskHistoryDialog
                    open={!!historyRisk}
                    riskId={historyRisk.id}
                    riskTitle={historyRisk.risk_title}
                    onClose={() => setHistoryRisk(null)}
                />
            )}
            {/* Delete Confirmation Dialog */}
            <Dialog.Root
                open={!!deletingRisk}
                onOpenChange={(details) => {
                    if (!details.open && !deleting) {
                        setDeletingRisk(null)
                        setDeleteError('')
                    }
                }}
                placement='center'
            >
                <Portal>
                    <Dialog.Backdrop />

                    <Dialog.Positioner px='1rem'>
                        <Dialog.Content maxW='28rem'>
                            <Dialog.Header>
                                <Dialog.Title>
                                    Confirm Delete
                                </Dialog.Title>
                            </Dialog.Header>

                            <Dialog.Body>
                                <Stack gap='3'>
                                    <Text>
                                        Are you sure you want to delete this risk?
                                    </Text>

                                    {deletingRisk && (
                                        <Box
                                            borderWidth='1px'
                                            borderRadius='md'
                                            p='3'
                                            bg='bg.subtle'
                                        >
                                            <Text fontWeight='600'>
                                                {deletingRisk.risk_title}
                                            </Text>

                                            <Text
                                                color='fg.muted'
                                                fontSize='sm'
                                                mt='1'
                                            >
                                                {deletingRisk.category} · Score:{' '}
                                                {deletingRisk.risk_score}/25 ·{' '}
                                                {deletingRisk.risk_level}
                                            </Text>
                                        </Box>
                                    )}

                                    <Text
                                        color='red.500'
                                        fontSize='sm'
                                        fontWeight='medium'
                                    >
                                        This action cannot be undone.
                                    </Text>

                                    {deleteError && (
                                        <Text color='red.500' fontSize='sm'>
                                            {deleteError}
                                        </Text>
                                    )}
                                </Stack>
                            </Dialog.Body>

                            <Dialog.Footer gap='2'>
                                <Button
                                    variant='outline'
                                    onClick={() => {
                                        setDeletingRisk(null)
                                        setDeleteError('')
                                    }}
                                    disabled={deleting}
                                >
                                    Cancel
                                </Button>

                                <Button
                                    colorPalette='red'
                                    onClick={() => void handleDeleteRisk()}
                                    loading={deleting}
                                    disabled={deleting}
                                >
                                    <LuTrash2 /> Delete Risk
                                </Button>
                            </Dialog.Footer>

                            <Dialog.CloseTrigger asChild>
                                <CloseButton
                                    size='sm'
                                    disabled={deleting}
                                />
                            </Dialog.CloseTrigger>
                        </Dialog.Content>
                    </Dialog.Positioner>
                </Portal>
            </Dialog.Root>

        </Stack>
    )
}
