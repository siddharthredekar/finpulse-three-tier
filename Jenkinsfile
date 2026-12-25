
pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
    }

    environment {
        DOCKERHUB_USER = 'siddharth0109'

        FRONTEND_IMAGE = 'siddharth0109/finpulse-frontend'
        BACKEND_IMAGE  = 'siddharth0109/finpulse-backend'

        GITHUB_REPO = 'git@github.com:siddharthredekar/finpulse-three-tier.git'
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm

                sh '''
                    git fetch --tags origin
                '''
            }
        }

        stage('Detect Changes') {
            steps {
                script {
                    def changedFiles = []

                    def previousCommit = env.GIT_PREVIOUS_SUCCESSFUL_COMMIT

                    if (previousCommit &&
                        sh(
                            script: "git cat-file -e ${previousCommit}^{commit}",
                            returnStatus: true
                        ) == 0) {

                        changedFiles = sh(
                            script: "git diff --name-only ${previousCommit} ${env.GIT_COMMIT}",
                            returnStdout: true
                        ).trim().split('\n').findAll { it }

                    } else if (
                        sh(
                            script: 'git rev-parse HEAD^',
                            returnStatus: true
                        ) == 0
                    ) {

                        changedFiles = sh(
                            script: 'git diff --name-only HEAD^ HEAD',
                            returnStdout: true
                        ).trim().split('\n').findAll { it }

                    } else {
                        changedFiles = sh(
                            script: 'git ls-tree -r --name-only HEAD',
                            returnStdout: true
                        ).trim().split('\n').findAll { it }
                    }

                    env.BUILD_FRONTEND = changedFiles.any {
                        it.startsWith('frontend/')
                    } ? 'true' : 'false'

                    env.BUILD_BACKEND = changedFiles.any {
                        it.startsWith('backend/')
                    } ? 'true' : 'false'

                    echo "Frontend changed: ${env.BUILD_FRONTEND}"
                    echo "Backend changed: ${env.BUILD_BACKEND}"
                    echo "Changed files: ${changedFiles}"
                }
            }
        }

        stage('Build and Push Docker Images') {
            when {
                expression {
                    env.BUILD_FRONTEND == 'true' ||
                    env.BUILD_BACKEND == 'true'
                }
            }

            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'docker-hub',
                        usernameVariable: 'DH_USER',
                        passwordVariable: 'DH_TOKEN'
                    ),
                    sshUserPrivateKey(
                        credentialsId: 'jenkin',
                        keyFileVariable: 'SSH_KEY'
                    )
                ]) {

                    sh '''
                        set -e

                        echo "$DH_TOKEN" | docker login \
                            -u "$DH_USER" --password-stdin

                        git config user.email "jenkins@localhost"
                        git config user.name "Jenkins CI"

                        export GIT_SSH_COMMAND="ssh -i $SSH_KEY -o IdentitiesOnly=yes -o StrictHostKeyChecking=yes"

                        if [ "$BUILD_FRONTEND" = "true" ]; then

                            echo "Building frontend image..."

                            LAST_TAG=$(git tag --list 'frontend-v*' --sort=-v:refname | head -n 1)

                            if [ -z "$LAST_TAG" ]; then
                                VERSION=1
                            else
                                VERSION=$(echo "$LAST_TAG" | sed 's/frontend-v//')
                                VERSION=$((VERSION + 1))
                            fi

                            NEW_TAG="frontend-v${VERSION}"

                            docker build \
                                -t "$FRONTEND_IMAGE:v${VERSION}" \
                                -t "$FRONTEND_IMAGE:latest" \
                                ./frontend

                            docker push "$FRONTEND_IMAGE:v${VERSION}"
                            docker push "$FRONTEND_IMAGE:latest"

                            git tag "$NEW_TAG"
                            git push "$GITHUB_REPO" "$NEW_TAG"

                            echo "Frontend pushed: v${VERSION}"
                        fi

                        if [ "$BUILD_BACKEND" = "true" ]; then

                            echo "Building backend image..."

                            LAST_TAG=$(git tag --list 'backend-v*' --sort=-v:refname | head -n 1)

                            if [ -z "$LAST_TAG" ]; then
                                VERSION=1
                            else
                                VERSION=$(echo "$LAST_TAG" | sed 's/backend-v//')
                                VERSION=$((VERSION + 1))
                            fi

                            NEW_TAG="backend-v${VERSION}"

                            docker build \
                                -t "$BACKEND_IMAGE:v${VERSION}" \
                                -t "$BACKEND_IMAGE:latest" \
                                ./backend

                            docker push "$BACKEND_IMAGE:v${VERSION}"
                            docker push "$BACKEND_IMAGE:latest"

                            git tag "$NEW_TAG"
                            git push "$GITHUB_REPO" "$NEW_TAG"

                            echo "Backend pushed: v${VERSION}"
                        fi

                        docker logout
                    '''
                }
            }
        }

        stage('No Application Changes') {
            when {
                expression {
                    env.BUILD_FRONTEND == 'false' &&
                    env.BUILD_BACKEND == 'false'
                }
            }

            steps {
                echo 'No frontend or backend changes. Docker builds skipped.'
            }
        }
    }

    post {
        success {
            echo 'FinPulse CI/CD pipeline completed successfully.'
        }

        failure {
            echo 'FinPulse pipeline failed. Check the Jenkins console output.'
        }
    }
}

