import { Alert, Card, CardContent, Icon, Stack } from '@kuntiwar/tonalkit';

export function Contributing() {
    return (
        <div className="docs-content">
            <p className="docs-eyebrow">Community</p>
            <h1 className="docs-h1">Contributing</h1>
            <p className="docs-lead">
                Our contribution guide is coming soon. We&apos;ll soon share details on how to raise issues, submit pull requests, and publish updates.
            </p>

            <Alert severity="info" title="Coming soon" style={{ marginBottom: 24 }}>
                We are putting together the guidelines for reporting bugs, proposing new components, and getting started with local development and publishing.
            </Alert>

            <Card variant="outlined">
                <CardContent>
                    <Stack spacing={3}>
                        <Stack direction="row" spacing={2} alignItems="center">
                            <Icon name="info" size={24} style={{ color: 'var(--tk-color-primary)' }} />
                            <h2 style={{ font: 'var(--tk-type-title-medium)', margin: 0, color: 'var(--tk-color-on-surface)' }}>
                                Need help or found an issue?
                            </h2>
                        </Stack>
                        <p style={{ margin: 0, color: 'var(--tk-color-on-surface-variant)' }}>
                            Until the contribution workflow is published, if you face any issue or have feedback, please reach out at{' '}
                            <a href="mailto:kunaltiwari5596@gmail.com" style={{ color: 'var(--tk-color-primary)' }}>
                                kunaltiwari5596@gmail.com
                            </a>
                            .
                        </p>
                        <div>
                        </div>
                    </Stack>
                </CardContent>
            </Card>
        </div>
    );
}
